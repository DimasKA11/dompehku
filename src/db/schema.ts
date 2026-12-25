import { sql } from 'drizzle-orm';
import { check, index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

/**
 * The tables in the phone's database. After changing this file, run `npm run db:generate`.
 * That writes a migration to drizzle/, which each phone runs once the next time the app opens.
 */

/** What money is spent on or comes from. The first ones are added by drizzle/0001_default_categories.sql. */
export const categories = sqliteTable(
  'categories',
  {
    id: integer().primaryKey(),
    name: text().notNull(),
    type: text({ enum: ['income', 'expense'] }).notNull(),
    // Monthly limit in whole rupiah, the same every month. Null means no budget.
    budget: integer(),
  },
  (t) => [uniqueIndex('categories_name_type').on(t.name, t.type)],
);

/** Money in and out. */
export const transactions = sqliteTable(
  'transactions',
  {
    id: integer().primaryKey(),
    // Whole rupiah, always positive. The category's type says whether it is income or expense.
    amount: integer().notNull(),
    categoryId: integer()
      .notNull()
      .references(() => categories.id),
    // Local calendar date, YYYY-MM-DD.
    date: text().notNull(),
    note: text().notNull().default(''),
  },
  (t) => [index('transactions_date').on(t.date), check('amount_positive', sql`${t.amount} > 0`)],
);

/** Rules that add the same transaction every month. */
export const recurring = sqliteTable(
  'recurring',
  {
    id: integer().primaryKey(),
    amount: integer().notNull(),
    categoryId: integer()
      .notNull()
      .references(() => categories.id),
    note: text().notNull().default(''),
    // Day of the month. Kept apart from nextDate, so the 31st returns after a shorter month.
    day: integer().notNull(),
    // The next date to record, YYYY-MM-DD.
    nextDate: text().notNull(),
  },
  (t) => [check('recurring_amount_positive', sql`${t.amount} > 0`)],
);

export type CategoryType = (typeof categories.$inferSelect)['type'];
