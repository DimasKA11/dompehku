// Runs the real queries in Jest, on Node's built-in SQLite.
import { DatabaseSync } from 'node:sqlite';

export function openDatabaseSync() {
  const db = new DatabaseSync(':memory:');
  return {
    execSync: (sql: string) => db.exec(sql),
    prepareSync(sql: string) {
      const stmt = db.prepare(sql);
      const execute = (raw: boolean) => (params: any[]) => {
        stmt.setReturnArrays(raw);
        if (stmt.columns().length === 0) {
          const { changes, lastInsertRowid } = stmt.run(...params);
          return { changes, lastInsertRowId: lastInsertRowid };
        }
        const rows = stmt.all(...params);
        return { getAllSync: () => rows, getFirstSync: () => rows[0] ?? null };
      };
      return { executeSync: execute(false), executeForRawResultSync: execute(true) };
    },
  };
}
