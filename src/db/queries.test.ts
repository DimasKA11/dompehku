import { migrate } from 'drizzle-orm/expo-sqlite/migrator';

import migrations from '../../drizzle/migrations';
import { db } from './client';
import {
  addCategory,
  addDueRecurring,
  countCategoryUse,
  createBackup,
  deleteCategory,
  deleteRecurring,
  deleteTransaction,
  findTransactions,
  firstRepeat,
  getBalance,
  getMonthHistory,
  getMonthTotals,
  getTransaction,
  listCategories,
  listRecurring,
  listTransactions,
  parseBackup,
  renameCategory,
  restoreBackup,
  saveBudgets,
  saveRecurring,
  saveTransaction,
  transactionInput,
} from './queries';

const category = (name: string) => listCategories().find((c) => c.name === name)!.id;

beforeAll(() => migrate(db, migrations));
beforeEach(() => {
  const categories = listCategories().map((c) => ({ ...c, budget: null }));
  restoreBackup({ app: 'dompehku', version: 1, categories, transactions: [], recurring: [] });
  saveTransaction({ amount: 5_000_000, categoryId: category('Gaji'), date: '2026-11-30', note: '' });
  saveTransaction({ amount: 15_000, categoryId: category('Makan'), date: '2026-12-01', note: 'Bakso' });
  saveTransaction({ amount: 20_000, categoryId: category('Makan'), date: '2026-12-31', note: '' });
});

test('balance covers all months, totals and list only the chosen month', () => {
  expect(getBalance()).toBe(4_965_000);
  expect(getMonthTotals('2026-12')).toMatchObject([{ name: 'Makan', type: 'expense', total: 35_000 }]);
  expect(listTransactions('2026-12').map((t) => t.amount)).toEqual([20_000, 15_000]);
  expect(listTransactions('2027-01')).toEqual([]);
});

test('month history fills empty months and leaves out later ones', () => {
  expect(getMonthHistory('2026-12', 3)).toEqual([
    { month: '2026-10', income: 0, expense: 0 },
    { month: '2026-11', income: 5_000_000, expense: 0 },
    { month: '2026-12', income: 0, expense: 35_000 },
  ]);
  expect(getMonthHistory('2026-11').map((m) => m.month)).toEqual([
    '2026-06',
    '2026-07',
    '2026-08',
    '2026-09',
    '2026-10',
    '2026-11',
  ]);
});

test('edits and deletes one transaction', () => {
  const [last, first] = listTransactions('2026-12');
  saveTransaction({ amount: 1_000, categoryId: category('Bonus'), date: '2026-12-02', note: 'x' }, first.id);
  expect(getTransaction(first.id)).toMatchObject({ amount: 1_000, type: 'income', note: 'x' });
  deleteTransaction(last.id);
  expect(getBalance()).toBe(5_001_000);
});

test('adding a category that exists reuses it', () => {
  expect(addCategory('makan', 'expense')).toBe(category('Makan'));
  expect(addCategory('Kopi', 'expense')).toBe(category('Kopi'));
});

test('renaming keeps transactions, and refuses a name already in use', () => {
  const id = category('Makan');
  expect(renameCategory(id, 'transport')).toBe(false);
  expect(renameCategory(id, 'Jajan')).toBe(true);
  expect(listTransactions('2026-12').map((t) => t.category)).toEqual(['Jajan', 'Jajan']);
  expect(renameCategory(id, 'makan')).toBe(true);
  expect(renameCategory(id, 'Makan')).toBe(true);
});

test('deleting a category moves what uses it, and never drops a transaction', () => {
  const id = addCategory('Sementara', 'expense');
  saveRecurring({ amount: 700, categoryId: id, date: '2026-12-05', note: '' }, '2026-12-05');
  const balance = getBalance();
  expect(countCategoryUse(id)).toEqual({ transactions: 1, recurring: 1 });
  expect(() => deleteCategory(id)).toThrow();
  deleteCategory(id, category('Belanja'));
  expect(getBalance()).toBe(balance);
  expect(listRecurring()).toMatchObject([{ category: 'Belanja' }]);
  expect(listCategories().some((c) => c.id === id)).toBe(false);
});

test('a repeat starts after today and never fills in the past', () => {
  expect(firstRepeat('2026-12-24', '2026-12-24')).toBe('2027-01-24');
  expect(firstRepeat('2026-10-28', '2026-12-24')).toBe('2026-12-28');
  expect(firstRepeat('2026-10-05', '2026-12-24')).toBe('2027-01-05');
  expect(firstRepeat('2027-01-31', '2026-12-24')).toBe('2027-02-28');
});

test('repeats catch up on missed months once, and the 31st survives February', () => {
  saveRecurring(
    { amount: 1_000, categoryId: category('Tagihan'), date: '2026-12-31', note: 'Kos' },
    '2026-12-31',
  );
  addDueRecurring('2027-01-30');
  expect(listTransactions('2027-01')).toEqual([]);
  addDueRecurring('2027-03-31');
  addDueRecurring('2027-03-31');
  expect(['2027-01', '2027-02', '2027-03'].flatMap(listTransactions).map((t) => [t.date, t.note])).toEqual([
    ['2027-01-31', 'Kos'],
    ['2027-02-28', 'Kos'],
    ['2027-03-31', 'Kos'],
  ]);
  const [rule] = listRecurring();
  expect(rule.nextDate).toBe('2027-04-30');
  expect(parseBackup(JSON.stringify(createBackup()))).toEqual(createBackup());
  deleteRecurring(rule.id);
  addDueRecurring('2028-01-01');
  expect(listTransactions('2027-04')).toEqual([]);
});

test('search covers notes, categories and amounts in every month', () => {
  const found = (text: string, type?: 'income' | 'expense') =>
    findTransactions({ text, type }).items.map((t) => t.amount);
  expect(found('bakso')).toEqual([15_000]);
  expect(found(' MAKAN ')).toEqual([20_000, 15_000]);
  expect(found('20.000')).toEqual([20_000]);
  expect(found('%')).toEqual([]);
  expect(found('')).toEqual([20_000, 15_000, 5_000_000]);
  expect(found('', 'income')).toEqual([5_000_000]);
  expect(findTransactions({})).toMatchObject({ count: 3, income: 5_000_000, expense: 35_000 });
  expect(findTransactions({ month: '2026-12' })).toMatchObject({ count: 2, income: 0, expense: 35_000 });
  expect(findTransactions({ month: '2026-12', type: 'income' }).items).toEqual([]);
});

test('budgets show up without spending, and zero removes them', () => {
  saveBudgets([{ id: category('Tagihan'), budget: 500_000 }]);
  expect(getMonthTotals('2027-01')).toMatchObject([{ name: 'Tagihan', total: 0, budget: 500_000 }]);
  expect(getMonthTotals('2026-12').map((c) => c.name)).toEqual(['Makan', 'Tagihan']);
  expect(parseBackup(JSON.stringify(createBackup()))).toEqual(createBackup());
  saveBudgets([{ id: category('Tagihan'), budget: 0 }]);
  expect(getMonthTotals('2027-01')).toEqual([]);
});

test('a search returns the newest matches, a month returns everything', () => {
  const backup = createBackup();
  const row = { amount: 10, categoryId: category('Makan'), date: '2026-10-01', note: '' };
  restoreBackup({ ...backup, transactions: Array.from({ length: 150 }, (_, i) => ({ ...row, id: i + 1 })) });
  expect(findTransactions({ text: 'makan' })).toMatchObject({ count: 150, expense: 1_500 });
  expect(findTransactions({ text: 'makan' }).items).toHaveLength(100);
  expect(findTransactions({ month: '2026-10' }).items).toHaveLength(150);
});

test('imports a backup made before budgets and repeats existed', () => {
  const old = createBackup();
  const categories = old.categories.map(({ id, name, type }) => ({
    id,
    name,
    type,
  }));
  // An undefined list is left out of the JSON.
  restoreBackup(parseBackup(JSON.stringify({ ...old, categories, recurring: undefined })));
  expect(createBackup()).toEqual(old);
});

test('backup survives a round trip', () => {
  const backup = createBackup();
  deleteTransaction(backup.transactions[0].id);
  restoreBackup(parseBackup(JSON.stringify(backup)));
  expect(createBackup()).toEqual(backup);
});

test('restores more rows than fit in one insert', () => {
  const backup = createBackup();
  const row = { amount: 1, categoryId: category('Makan'), date: '2026-10-01', note: '' };
  backup.transactions = Array.from({ length: 1201 }, (_, i) => ({
    ...row,
    id: i + 1,
  }));
  restoreBackup(backup);
  expect(getBalance()).toBe(-1201);
});

test('a broken backup leaves the old data in place', () => {
  const before = createBackup();
  const broken = {
    ...before,
    transactions: [{ ...before.transactions[0], categoryId: 9999 }],
  };
  expect(() => restoreBackup(broken)).toThrow();
  expect(createBackup()).toEqual(before);
  expect(() => parseBackup('{"app":"lain"}')).toThrow();
});

test('rejects invalid input', () => {
  const valid = { amount: 1, categoryId: 1, date: '2026-12-01', note: '' };
  expect(transactionInput.safeParse(valid).success).toBe(true);
  for (const bad of [
    { amount: 0 },
    { amount: 1.5 },
    { amount: -1 },
    { categoryId: 0 },
    { date: '2026-02-30' },
  ])
    expect(transactionInput.safeParse({ ...valid, ...bad }).success).toBe(false);
});
