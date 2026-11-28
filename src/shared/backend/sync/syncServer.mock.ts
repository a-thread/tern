import type { LocalDb } from '../localDb';
import { fromColumns, toColumn } from '../dataTables';
import { SYNC_TABLES, type SyncServer, type SyncTable } from './syncEngine';

const specOf = (table: string) => SYNC_TABLES.find((t) => t.table === table)!;

const where = (s: SyncTable) =>
  (s.fixed ? Object.keys(s.fixed) : s.key).map((k) => `${k} = ?`).join(' AND ');

/**
 * For tests: an account played by a second phone database. Every pull reads everything, and
 * deletions aren't passed on, which is all the gate's tests need.
 */
export function createLocalDbSyncServer(db: LocalDb): SyncServer {
  let version = 0;
  return {
    async push(changes) {
      for (const c of changes) {
        const s = specOf(c.table);
        if ('deleted' in c) {
          await db.run(
            `DELETE FROM ${s.table} WHERE ${where(s)}`,
            s.fixed
              ? Object.values(s.fixed)
              : s.key.map((k) => c.key[k] as string),
          );
          continue;
        }
        const columns = [...Object.keys(s.fixed ?? {}), ...s.columns];
        await db.run(
          `INSERT OR REPLACE INTO ${s.table} (${columns.join(', ')})
           VALUES (${columns.map(() => '?').join(', ')})`,
          [
            ...Object.values(s.fixed ?? {}),
            ...s.columns.map((col) => toColumn(s, col, c.row[col])),
          ],
        );
      }
      return [];
    },
    // Everything, every time: a new version so it's never "unchanged", in one page.
    async pull() {
      const at = new Date().toISOString();
      const tables: Record<string, Record<string, unknown>[]> = {};
      for (const s of SYNC_TABLES) {
        tables[s.table] = (
          await db.all<Record<string, unknown>>(`SELECT * FROM ${s.table}`)
        ).map((row) => ({ ...fromColumns(s, row), synced_at: at }));
      }
      version += 1;
      return { version, tables, deletions: [], page_size: Infinity };
    },
  };
}
