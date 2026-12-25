import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';

/** The one connection to the database file on the phone. Use it through queries.ts. */
const sqlite = openDatabaseSync('dompehku.db');
// SQLite does not check references unless asked to.
sqlite.execSync('PRAGMA foreign_keys = ON');

export const db = drizzle(sqlite);
