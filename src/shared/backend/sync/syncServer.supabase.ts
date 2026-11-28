import type { TernClient } from '../supabase';
import type { SyncPage, SyncServer } from './syncEngine';

/** The account's side of sync (supabase/migrations/20261129000000_phone_first_sync.sql). */
export function createSupabaseSyncServer(db: TernClient): SyncServer {
  return {
    async push(changes) {
      const { data, error } = await db.rpc('sync_push', { changes });
      if (error) throw error;
      return (data ?? []) as { index: number; error: string }[];
    },
    async pull(since) {
      const { data, error } = await db.rpc('sync_pull', { since });
      if (error) throw error;
      return data as SyncPage;
    },
  };
}
