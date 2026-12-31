import type { LocalDb } from '@shared/backend/localDb';
import { LocalSchema } from '@shared/backend/localSchema';
import { LocalMetaKey, setLocalMeta } from '@shared/backend/localMeta';
import { stopSyncing } from '@shared/backend/sync/syncEngine';
import type { DataRepository } from './data.repository';
import type { TernExport } from './models/ternExport';
import {
  DataTables,
  fromColumns,
  toColumn,
  type DataList,
} from '@shared/backend/dataTables';

type Row = Record<string, unknown>;

const now = () => new Date().toISOString();

/** Export, erase and restore for the on-device database. The export has the same shape as an account's. */
export function createLocalDataRepository(db: LocalDb): DataRepository {
  const all = (table: string) => db.all<Row>(`SELECT * FROM ${table}`);
  // Entries only: settings are one document, replaced rather than added.
  const rowCount = async () => {
    let n = 0;
    for (const { table } of DataTables.ALL) {
      const [{ count }] = await db.all<{ count: number }>(
        `SELECT COUNT(*) AS count FROM ${table}`,
      );
      n += count;
    }
    return n;
  };

  const deleteAll = () =>
    db.transaction(async (tx) => {
      for (const table of LocalSchema.DATA_TABLES) {
        await tx.run(`DELETE FROM ${table}`);
      }
      // The phone no longer holds another account's copy, so any account may claim it.
      await setLocalMeta(tx, LocalMetaKey.COPIED_FROM_ACCOUNT, null);
      await setLocalMeta(tx, LocalMetaKey.COPY_BASE, null);
    });

  return {
    async exportAll(): Promise<TernExport> {
      const [settings] = await db.all<{ data: string }>(
        'SELECT data FROM settings WHERE id = 1',
      );
      const lists = await Promise.all(
        DataTables.ALL.map(async (spec) => [
          spec.list,
          (await all(spec.table)).map((r) => fromColumns(spec, r)),
        ]),
      );
      return {
        exportedAt: new Date().toISOString(),
        weightUnit: 'lb',
        settings: settings ? JSON.parse(settings.data) : null,
        ...(Object.fromEntries(lists) as Record<DataList, unknown[]>),
      };
    },

    deleteAll,
    // For a phone that isn't syncing: left on, the erasure would be sent at the next sign-in.
    async deleteAccount() {
      await stopSyncing(db);
      await deleteAll();
    },

    async importAll(copy, options) {
      const before = await rowCount();
      await db.transaction(async (tx) => {
        for (const spec of DataTables.ALL) {
          const sql = `INSERT OR IGNORE INTO ${spec.table} (${spec.columns.join(', ')})
                       VALUES (${spec.columns.map(() => '?').join(', ')})`;
          for (const item of copy[spec.list]) {
            if (!item || typeof item !== 'object') continue;
            const row = item as Row;
            // OR IGNORE: a row already here, or one missing what its table requires, is skipped.
            await tx.run(
              sql,
              spec.columns.map((c) => toColumn(spec, c, row[c])),
            );
          }
        }
        if (
          !options?.keepSettings &&
          copy.settings &&
          typeof copy.settings === 'object'
        ) {
          await tx.run(
            'INSERT OR REPLACE INTO settings (id, data, updated_at) VALUES (1, ?, ?)',
            [JSON.stringify(copy.settings), now()],
          );
        }
      });
      return (await rowCount()) - before;
    },
  };
}
