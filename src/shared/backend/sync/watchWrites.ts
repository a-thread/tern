import type { LocalDb } from '../localDb';

/** The same database, telling `onWrite` listeners after each write, so sync can follow soon after. */
export function watchWrites(db: LocalDb) {
  const listeners = new Set<() => void>();
  const watch = (inner: LocalDb): LocalDb => ({
    exec: (sql) => inner.exec(sql),
    all: (sql, params) => inner.all(sql, params),
    async run(sql, params) {
      await inner.run(sql, params);
      listeners.forEach((listener) => listener());
    },
    transaction: (work) => inner.transaction((tx) => work(watch(tx))),
  });
  return {
    db: watch(db),
    onWrite(listener: () => void): () => void {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
