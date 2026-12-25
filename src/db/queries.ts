import { and, asc, count, desc, eq, gte, isNotNull, lte, or, sql } from 'drizzle-orm';
import { z } from 'zod';

import { dayInMonth, shiftMonth } from '@/lib/format';

import { db } from './client';
import { categories, recurring, transactions, type CategoryType } from './schema';

/**
 * Every read and write of the money data goes through this file. Screens never write SQL.
 *
 * Sections, in order: input rules, transactions, categories, budgets, repeating transactions, backup.
 * The tables are described in schema.ts.
 *
 * Calls are synchronous: the result is there on the next line, no await needed.
 * Every change here should have a test in queries.test.ts.
 */

// ---------- Input rules ----------

/** What a valid transaction looks like. The messages appear under the form fields. */
export const transactionInput = z.object({
  amount: z.int('Isi nominal').positive('Isi nominal').max(999_999_999_999, 'Nominal terlalu besar'),
  categoryId: z.int().positive('Pilih kategori'),
  date: z.iso.date(),
  note: z.string().trim().max(200, 'Catatan maksimal 200 karakter'),
});
export type TransactionInput = z.infer<typeof transactionInput>;

/** What a valid backup file looks like. A new field needs a default, or older files stop importing. */
const backupSchema = z.object({
  app: z.literal('dompehku'),
  version: z.literal(1),
  categories: z.array(
    z.object({
      id: z.int().positive(),
      name: z.string().trim().min(1),
      type: z.enum(['income', 'expense']),
      // Backups made before budgets existed do not have this field.
      budget: z.int().positive().nullable().default(null),
    }),
  ),
  transactions: z.array(transactionInput.extend({ id: z.int().positive() })),
  // Backups made before recurring transactions existed do not have this list.
  recurring: z
    .array(
      transactionInput.pick({ amount: true, categoryId: true, note: true }).extend({
        id: z.int().positive(),
        day: z.int().min(1).max(31),
        nextDate: z.iso.date(),
      }),
    )
    .default([]),
});
export type Backup = z.infer<typeof backupSchema>;

// ---------- Transactions ----------

/** Text dates sort like real dates, and no month goes past the 31st. */
const inMonth = (month: string) =>
  and(gte(transactions.date, `${month}-01`), lte(transactions.date, `${month}-31`));

/** Income minus expenses over all months. */
export function getBalance() {
  const row = db
    .select({
      balance: sql<number>`coalesce(sum(case when ${categories.type} = 'income' then ${transactions.amount} else -${transactions.amount} end), 0)`,
    })
    .from(transactions)
    .innerJoin(categories, eq(categories.id, transactions.categoryId))
    .get();
  return row?.balance ?? 0;
}

/** Totals per category for a YYYY-MM month, largest first. Budgeted categories appear even at zero. */
export function getMonthTotals(month: string) {
  const total = sql<number>`coalesce(sum(${transactions.amount}), 0)`;
  return db
    .select({
      id: categories.id,
      name: categories.name,
      type: categories.type,
      budget: categories.budget,
      total,
    })
    .from(categories)
    .leftJoin(transactions, and(eq(transactions.categoryId, categories.id), inMonth(month)))
    .groupBy(categories.id)
    .having(or(sql`${total} > 0`, isNotNull(categories.budget)))
    .orderBy(desc(total), asc(categories.id))
    .all();
}

export type MonthTotal = { month: string; income: number; expense: number };

/** Totals for a run of months ending at lastMonth, oldest first. Empty months are zero. */
export function getMonthHistory(lastMonth: string, count = 6): MonthTotal[] {
  const months = Array.from({ length: count }, (_, i) => shiftMonth(lastMonth, i - count + 1));
  const month = sql<string>`substr(${transactions.date}, 1, 7)`;
  const sumOf = (type: CategoryType) =>
    sql<number>`sum(case when ${categories.type} = ${type} then ${transactions.amount} else 0 end)`;
  const rows = db
    .select({ month, income: sumOf('income'), expense: sumOf('expense') })
    .from(transactions)
    .innerJoin(categories, eq(categories.id, transactions.categoryId))
    .where(and(gte(transactions.date, `${months[0]}-01`), lte(transactions.date, `${lastMonth}-31`)))
    .groupBy(month)
    .all();
  return months.map((m) => rows.find((row) => row.month === m) ?? { month: m, income: 0, expense: 0 });
}

/** The start of every query that returns transactions for a list, newest first. */
const selectTransactions = () =>
  db
    .select({
      id: transactions.id,
      amount: transactions.amount,
      date: transactions.date,
      note: transactions.note,
      categoryId: categories.id,
      category: categories.name,
      type: categories.type,
    })
    .from(transactions)
    .innerJoin(categories, eq(categories.id, transactions.categoryId))
    .orderBy(desc(transactions.date), desc(transactions.id));

/** All transactions of a YYYY-MM month, newest first. */
export const listTransactions = (month: string) => selectTransactions().where(inMonth(month)).all();

export type TransactionItem = ReturnType<typeof listTransactions>[number];

/** The most results a search over all months returns. */
export const SEARCH_LIMIT = 100;

type TransactionFilter = {
  /** Found in the note or category name, or equal to the amount. */
  text?: string;
  type?: CategoryType;
  /** YYYY-MM. Leave out to search every month. */
  month?: string;
};

/**
 * Transactions that match every given filter, with how many there are and what they add up to.
 * Over all months, `items` holds only the newest ones. The count and totals always cover every match.
 */
export function findTransactions({ text = '', type, month }: TransactionFilter) {
  const query = text.trim();
  // instr has no wildcards, so % and _ are searched as typed.
  const contains = (column: typeof transactions.note | typeof categories.name) =>
    sql`instr(lower(${column}), lower(${query})) > 0`;
  const amount = /^[\d.]+$/.test(query) ? Number(query.replaceAll('.', '')) : 0;
  const matches = and(
    or(contains(transactions.note), contains(categories.name), eq(transactions.amount, amount)),
    type && eq(categories.type, type),
    month ? inMonth(month) : undefined,
  );

  const sumOf = (t: CategoryType) =>
    sql<number>`coalesce(sum(case when ${categories.type} = ${t} then ${transactions.amount} end), 0)`;
  const summary = db
    .select({ count: count(), income: sumOf('income'), expense: sumOf('expense') })
    .from(transactions)
    .innerJoin(categories, eq(categories.id, transactions.categoryId))
    .where(matches)
    .get()!;

  const rows = selectTransactions().where(matches);
  return { ...summary, items: month ? rows.all() : rows.limit(SEARCH_LIMIT).all() };
}

/** One transaction to fill the edit form, or undefined when it no longer exists. */
export function getTransaction(id: number) {
  return db
    .select({
      amount: transactions.amount,
      categoryId: transactions.categoryId,
      date: transactions.date,
      note: transactions.note,
      type: categories.type,
    })
    .from(transactions)
    .innerJoin(categories, eq(categories.id, transactions.categoryId))
    .where(eq(transactions.id, id))
    .get();
}

/** With an id it changes that transaction, without one it adds a new one. */
export function saveTransaction(input: TransactionInput, id?: number) {
  if (id) db.update(transactions).set(input).where(eq(transactions.id, id)).run();
  else db.insert(transactions).values(input).run();
}

export function deleteTransaction(id: number) {
  db.delete(transactions).where(eq(transactions.id, id)).run();
}

// ---------- Categories ----------

/** All categories of both types, oldest first. */
export function listCategories() {
  return db.select().from(categories).orderBy(asc(categories.id)).all();
}

/** Returns the id of the category, reusing one that already has this name. */
export function addCategory(name: string, type: CategoryType) {
  const existing = listCategories().find(
    (c) => c.type === type && c.name.toLowerCase() === name.toLowerCase(),
  );
  return existing?.id ?? db.insert(categories).values({ name, type }).returning().get().id;
}

/** Returns false when another category of the same type already has this name. */
export function renameCategory(id: number, name: string) {
  const all = listCategories();
  const type = all.find((c) => c.id === id)?.type;
  if (all.some((c) => c.id !== id && c.type === type && c.name.toLowerCase() === name.toLowerCase()))
    return false;
  db.update(categories).set({ name }).where(eq(categories.id, id)).run();
  return true;
}

/** How many transactions and recurring transactions point to a category. */
export function countCategoryUse(id: number) {
  const countIn = (table: typeof transactions | typeof recurring) =>
    db.select({ count: count() }).from(table).where(eq(table.categoryId, id)).get()!.count;
  return { transactions: countIn(transactions), recurring: countIn(recurring) };
}

/** Deletes a category after moving what uses it. Without moveTo it throws if the category is in use. */
export function deleteCategory(id: number, moveTo?: number) {
  db.transaction((tx) => {
    if (moveTo) {
      tx.update(transactions).set({ categoryId: moveTo }).where(eq(transactions.categoryId, id)).run();
      tx.update(recurring).set({ categoryId: moveTo }).where(eq(recurring.categoryId, id)).run();
    }
    tx.delete(categories).where(eq(categories.id, id)).run();
  });
}

// ---------- Budgets ----------

/** Saves the monthly limit of each category. Zero removes it. */
export function saveBudgets(budgets: { id: number; budget: number }[]) {
  db.transaction((tx) => {
    for (const { id, budget } of budgets)
      tx.update(categories)
        .set({ budget: budget || null })
        .where(eq(categories.id, id))
        .run();
  });
}

// ---------- Repeating transactions ----------

/** The first monthly date after both the first transaction and today, so no past months get filled in. */
export function firstRepeat(date: string, today: string) {
  const day = Number(date.slice(8));
  const from = date > today ? date : today;
  const sameMonth = dayInMonth(from.slice(0, 7), day);
  return sameMonth > from ? sameMonth : dayInMonth(shiftMonth(from.slice(0, 7), 1), day);
}

/** Saves a transaction and repeats it every month from then on. */
export function saveRecurring(input: TransactionInput, today: string) {
  const { amount, categoryId, note, date } = input;
  db.transaction((tx) => {
    tx.insert(transactions).values(input).run();
    tx.insert(recurring)
      .values({ amount, categoryId, note, day: Number(date.slice(8)), nextDate: firstRepeat(date, today) })
      .run();
  });
}

/** All repeating transactions, the next one due first. */
export function listRecurring() {
  return db
    .select({
      id: recurring.id,
      amount: recurring.amount,
      note: recurring.note,
      day: recurring.day,
      nextDate: recurring.nextDate,
      categoryId: categories.id,
      category: categories.name,
      type: categories.type,
    })
    .from(recurring)
    .innerJoin(categories, eq(categories.id, recurring.categoryId))
    .orderBy(asc(recurring.nextDate), asc(recurring.id))
    .all();
}

/** Stops repeating. Transactions already recorded stay. */
export function deleteRecurring(id: number) {
  db.delete(recurring).where(eq(recurring.id, id)).run();
}

/** Records every repeat up to today, including months when the app was never opened. */
export function addDueRecurring(today: string) {
  db.transaction((tx) => {
    for (const rule of tx.select().from(recurring).where(lte(recurring.nextDate, today)).all()) {
      const { id, day, amount, categoryId, note } = rule;
      let { nextDate } = rule;
      while (nextDate <= today) {
        tx.insert(transactions).values({ amount, categoryId, note, date: nextDate }).run();
        nextDate = dayInMonth(shiftMonth(nextDate.slice(0, 7), 1), day);
      }
      tx.update(recurring).set({ nextDate }).where(eq(recurring.id, id)).run();
    }
  });
}

// ---------- Backup ----------

/** All data as one object, ready for JSON.stringify. */
export function createBackup(): Backup {
  return {
    app: 'dompehku',
    version: 1,
    categories: listCategories(),
    transactions: db.select().from(transactions).all(),
    recurring: db.select().from(recurring).all(),
  };
}

/** Throws when the text is not a valid Dompehku backup. */
export function parseBackup(text: string): Backup {
  return backupSchema.parse(JSON.parse(text));
}

/** Replaces all data. Any failure rolls back, so the old data stays. */
export function restoreBackup(backup: Backup) {
  db.transaction((tx) => {
    tx.delete(recurring).run();
    tx.delete(transactions).run();
    tx.delete(categories).run();
    // Chunks stay under SQLite's limit on bound values per statement.
    for (let i = 0; i < backup.categories.length; i += 500)
      tx.insert(categories)
        .values(backup.categories.slice(i, i + 500))
        .run();
    for (let i = 0; i < backup.transactions.length; i += 500)
      tx.insert(transactions)
        .values(backup.transactions.slice(i, i + 500))
        .run();
    for (let i = 0; i < backup.recurring.length; i += 500)
      tx.insert(recurring)
        .values(backup.recurring.slice(i, i + 500))
        .run();
  });
}
