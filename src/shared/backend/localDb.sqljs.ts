import initSqlJs from 'sql.js';
import { createLocalDb, migrateLocalDb, type LocalDb } from './localDb';

export async function createSqlJsDb(): Promise<LocalDb> {
  const SQL = await initSqlJs();
  const db = new SQL.Database();
  return createLocalDb({
    exec: async (sql) => {
      db.exec(sql);
    },
    run: async (sql, params = []) => {
      db.run(sql, params);
    },
    all: async <T>(sql: string, params: (string | number | null)[] = []) => {
      const statement = db.prepare(sql, params);
      const out: T[] = [];
      while (statement.step()) out.push(statement.getAsObject() as T);
      statement.free();
      return out;
    },
  });
}

export async function createMigratedSqlJsDb(): Promise<LocalDb> {
  const db = await createSqlJsDb();
  await migrateLocalDb(db);
  return db;
}
