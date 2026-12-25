import { migrate } from 'drizzle-orm/expo-sqlite/migrator';

import migrations from '../../drizzle/migrations';
import { db } from './client';
import { createBackup } from './queries';

test('upgrading from the first version keeps existing transactions', async () => {
  const entries = migrations.journal.entries.slice(0, 2);
  await migrate(db, {
    ...migrations,
    journal: { ...migrations.journal, entries },
  });
  db.run(
    `insert into transactions (amount, categoryId, date, note) values (15000, 1, '2026-12-24', 'Bakso')`,
  );

  await migrate(db, migrations);

  const { categories, transactions } = createBackup();
  // toMatchObject, so a column added later does not break this test.
  expect(transactions).toMatchObject([
    { id: 1, amount: 15000, categoryId: 1, date: '2026-12-24', note: 'Bakso' },
  ]);
  expect(categories).toHaveLength(10);
  expect(categories[0]).toMatchObject({ id: 1, name: 'Makan', type: 'expense', budget: null });
});
