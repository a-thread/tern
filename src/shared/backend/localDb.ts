import { LocalSchema } from './localSchema';

/** A value SQLite can bind to a `?` placeholder. */
export type SqlValue = string | number | null;

/** Small on purpose so repositories test against `createSqlJsDb` without the native module. */
export interface LocalDb {
  /** Runs one or more statements with no parameters (schema changes). */
  exec(sql: string): Promise<void>;
  /** Runs one write (insert, update, delete). */
  run(sql: string, params?: SqlValue[]): Promise<void>;
  /** Runs a select and returns its rows. A query that matched nothing gives `[]`. */
  all<T>(sql: string, params?: SqlValue[]): Promise<T[]>;
  /**
   * Runs `work` in one transaction: it all lands, or none of it does. `work` must use `tx`;
   * anything else asked of the database waits until it's done.
   */
  transaction(work: (tx: LocalDb) => Promise<void>): Promise<void>;
}

/** The one SQLite connection a `LocalDb` runs on. */
export type SqlConnection = Pick<LocalDb, 'exec' | 'run' | 'all'>;

/**
 * Statements take turns. SQLite has one transaction per connection, so a write let in during
 * another's would be rolled back with it (and, during a sync, never noted to send).
 */
export function createLocalDb(connection: SqlConnection): LocalDb {
  let last: Promise<unknown> = Promise.resolve();
  const inTurn = <T>(statement: () => Promise<T>): Promise<T> => {
    const result = last.then(statement);
    last = result.catch(() => {});
    return result;
  };
  const tx: LocalDb = { ...connection, transaction: (work) => work(tx) };
  return {
    exec: (sql) => inTurn(() => connection.exec(sql)),
    run: (sql, params) => inTurn(() => connection.run(sql, params)),
    all: <T>(sql: string, params?: SqlValue[]) =>
      inTurn(() => connection.all<T>(sql, params)),
    transaction: (work) =>
      inTurn(async () => {
        await connection.exec('BEGIN');
        try {
          await work(tx);
          await connection.exec('COMMIT');
        } catch (error) {
          await connection.exec('ROLLBACK').catch(() => {});
          throw error;
        }
      }),
  };
}

/** `user_version` counts migrations run, so each runs once. */
export async function migrateLocalDb(
  db: LocalDb,
  migrations: readonly string[] = LocalSchema.MIGRATIONS,
): Promise<void> {
  const [{ user_version: version }] = await db.all<{ user_version: number }>(
    'PRAGMA user_version',
  );
  for (let v = version; v < migrations.length; v++) {
    // One transaction per step: a migration that fails leaves the version where it was.
    try {
      await db.exec(
        `BEGIN; ${migrations[v]}; PRAGMA user_version = ${v + 1}; COMMIT;`,
      );
    } catch (error) {
      await db.exec('ROLLBACK').catch(() => {});
      throw error;
    }
  }
}
