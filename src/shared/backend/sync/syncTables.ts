import type { SqlValue } from '../localDb';
import { DataTables, type DataTable } from '../dataTables';

export type SyncTable = Omit<DataTable, 'list'> & {
  fixed?: Readonly<Record<string, SqlValue>>;
};

const SETTINGS: SyncTable = {
  table: 'settings',
  key: [],
  columns: ['data', 'updated_at'],
  json: ['data'],
  times: ['updated_at'],
  fixed: { id: 1 },
};

export const SYNC_TABLES: readonly SyncTable[] = [SETTINGS, ...DataTables.ALL];
export const syncTable = (name: string) =>
  SYNC_TABLES.find((t) => t.table === name);
