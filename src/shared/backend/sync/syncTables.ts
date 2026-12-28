import type { SqlValue } from '../localDb';
import { DataTables, type DataTable } from '../dataTables';

export type SyncTable = Omit<DataTable, 'list'> & {
  fixed?: Readonly<Record<string, SqlValue>>;
};

export class SyncSchema {
  static readonly SETTINGS: SyncTable = {
    table: 'settings',
    key: [],
    columns: ['data', 'updated_at'],
    json: ['data'],
    times: ['updated_at'],
    fixed: { id: 1 },
  };
  static readonly SYNC_TABLES: readonly SyncTable[] = [
    SyncSchema.SETTINGS,
    ...DataTables.ALL,
  ];
}

export const syncTable = (name: string) =>
  SyncSchema.SYNC_TABLES.find((t) => t.table === name);
