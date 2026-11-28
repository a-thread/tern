import type { TernClient } from '../supabase';
import { allRows } from '../query';
import type { SyncServer } from './syncEngine';

/** The account's side of sync (supabase/migrations/20261129000000_phone_first_sync.sql). */
export function createSupabaseSyncServer(db: TernClient): SyncServer {
  return {
    async push(changes) {
      const { data, error } = await db.rpc('sync_push', { changes });
      if (error) throw error;
      return (data ?? []) as { index: number; error: string }[];
    },
    changedSince(table, since) {
      return allRows((from, to) => {
        // synced_at, then the key, so paging neither repeats nor skips a row.
        let query = db.from(table.table).select('*').order('synced_at');
        for (const k of table.key) query = query.order(k);
        if (since !== null) query = query.gte('synced_at', since);
        return query.range(from, to);
      });
    },
    deletedSince(since) {
      return allRows((from, to) => {
        let query = db
          .from('sync_deletions')
          .select('tbl, key, deleted_at')
          .order('deleted_at')
          .order('tbl')
          .order('key');
        if (since !== null) query = query.gte('deleted_at', since);
        return query.range(from, to);
      });
    },
  };
}
