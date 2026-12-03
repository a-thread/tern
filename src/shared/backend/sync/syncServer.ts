export type SyncRow = Record<string, unknown>;

export type SyncChange =
  | { table: string; row: SyncRow }
  | { table: string; key: SyncRow; deleted: true };

export type SyncDeletion = { tbl: string; key: SyncRow; deleted_at: string };

export type SyncSince = Record<string, string | number | null>;

export type SyncPage =
  | { version: number; unchanged: true }
  | {
      version: number;
      unchanged?: false;
      tables: Record<string, SyncRow[]>;
      deletions: SyncDeletion[];
      page_size: number;
    };

export interface SyncServer {
  push(changes: SyncChange[]): Promise<{ index: number; error: string }[]>;
  pull(since: SyncSince): Promise<SyncPage>;
}
