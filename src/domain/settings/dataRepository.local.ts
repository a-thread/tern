import type { LocalDb, SqlValue } from '@shared/backend/localDb';
import { LocalSchema } from '@shared/backend/localSchema';
import { LocalMetaKey, setLocalMeta } from '@shared/backend/localMeta';
import type { DataRepository } from './dataRepository';
import type { TernExport } from './models/ternExport';
import {
  DataTables,
  type DataList,
  type DataTable,
} from '@shared/backend/dataTables';

type Row = Record<string, unknown>;

const now = () => new Date().toISOString();

/** One value from a file as the column stores it; null for anything that doesn't fit. */
function toColumn(spec: DataTable, column: string, value: unknown): SqlValue {
  if (value === undefined || value === null) {
    return spec.defaults?.[column]?.() ?? null;
  }
  if (spec.json?.includes(column)) return JSON.stringify(value);
  if (spec.flags?.includes(column))
    return value === true || value === 1 ? 1 : 0;
  if (spec.numbers?.includes(column)) {
    const n = Number(value);
    // Fall back to a default so a NOT NULL column doesn't make INSERT OR IGNORE drop the row.
    return typeof value !== 'boolean' && value !== '' && Number.isFinite(n)
      ? n
      : (spec.defaults?.[column]?.() ?? null);
  }
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  if (spec.times?.includes(column)) {
    const t = new Date(value);
    return Number.isNaN(t.getTime()) ? null : t.toISOString();
  }
  return value;
}

/** A stored row as an export holds it: JSON as values, flags as true or false. */
function fromColumns(spec: DataTable, row: Row): Row {
  const out = { ...row };
  for (const c of spec.json ?? []) {
    out[c] = out[c] === null ? null : JSON.parse(out[c] as string);
  }
  for (const c of spec.flags ?? []) out[c] = out[c] === 1;
  return out;
}

/** Runs `work` in one transaction: it all lands, or none of it does. */
async function inTransaction(db: LocalDb, work: () => Promise<void>) {
  await db.exec('BEGIN');
  try {
    await work();
    await db.exec('COMMIT');
  } catch (error) {
    await db.exec('ROLLBACK').catch(() => {});
    throw error;
  }
}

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
    inTransaction(db, async () => {
      for (const table of LocalSchema.DATA_TABLES) {
        await db.run(`DELETE FROM ${table}`);
      }
      // The phone no longer holds another account's copy, so any account may claim it.
      await setLocalMeta(db, LocalMetaKey.COPIED_FROM_ACCOUNT, null);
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
    // There is no account on the phone: deleting it is deleting what it holds.
    deleteAccount: deleteAll,

    async importAll(copy) {
      const before = await rowCount();
      await inTransaction(db, async () => {
        for (const spec of DataTables.ALL) {
          const sql = `INSERT OR IGNORE INTO ${spec.table} (${spec.columns.join(', ')})
                       VALUES (${spec.columns.map(() => '?').join(', ')})`;
          for (const item of copy[spec.list]) {
            if (!item || typeof item !== 'object') continue;
            const row = item as Row;
            // OR IGNORE: a row already here, or one missing what its table requires, is skipped.
            await db.run(
              sql,
              spec.columns.map((c) => toColumn(spec, c, row[c])),
            );
          }
        }
        if (copy.settings && typeof copy.settings === 'object') {
          await db.run(
            'INSERT OR REPLACE INTO settings (id, data, updated_at) VALUES (1, ?, ?)',
            [JSON.stringify(copy.settings), now()],
          );
        }
      });
      return (await rowCount()) - before;
    },
  };
}
