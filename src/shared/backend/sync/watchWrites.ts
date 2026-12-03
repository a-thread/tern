import type { LocalDb } from '../localDb';

/** The same database, telling `onWrite` listeners after each write, so sync can follow soon after. */
export function watchWrites(db: LocalDb) {
  const listeners = new Set<() => void>();
  const watched: LocalDb = {
    exec: (sql) => db.exec(sql),
    all: (sql, params) => db.all(sql, params),
    async run(sql, params) {
      await db.run(sql, params);
      listeners.forEach((listener) => listener());
    },
  };
  return {
    db: watched,
    onWrite(listener: () => void): () => void {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
