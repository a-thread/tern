import type { TernClient } from '@shared/backend/supabase';
import { ok, rows } from '@shared/backend/query';
import type { DataRepository } from './dataRepository';
import type { TernExport } from './models/ternExport';
import {
  DataTables,
  type DataList,
  type DataTable,
} from '@shared/backend/dataTables';

// The server caps rows per request, so read pages until one comes back empty.
const PAGE = 1000;

export function createSupabaseDataRepository(db: TernClient): DataRepository {
  const all = async ({ table, key }: DataTable) => {
    const found: Record<string, unknown>[] = [];
    for (;;) {
      let query = db.from(table).select('*');
      for (const column of key) query = query.order(column);
      const page = await rows<Record<string, unknown>>(
        query.range(found.length, found.length + PAGE - 1),
      );
      if (page.length === 0) return found;
      found.push(...page);
    }
  };

  return {
    async exportAll(): Promise<TernExport> {
      const [settings, ...lists] = await Promise.all([
        db.from('settings').select('data').maybeSingle(),
        ...DataTables.ALL.map(all),
      ]);
      if (settings.error) throw settings.error;
      return {
        exportedAt: new Date().toISOString(),
        weightUnit: 'lb',
        settings: settings.data?.data ?? null,
        ...(Object.fromEntries(
          DataTables.ALL.map((spec, i) => [spec.list, lists[i]]),
        ) as Record<DataList, unknown[]>),
      };
    },

    async deleteAll({ keepTernary = false } = {}) {
      const tables = [...DataTables.ALL.map((t) => t.table), 'settings'];
      for (const table of tables) {
        await ok(db.from(table).delete().not('user_id', 'is', null));
      }
      // Out of any ternary too, taking your fish, postcards and dishes with you
      // (supabase/migrations/20261111000000_ternaries.sql). The shared bird keeps its days.
      if (!keepTernary) await ok(db.rpc('ternary_leave'));
    },

    async deleteAccount() {
      // Cascades to every row (migrations/20260922000000_delete_account.sql).
      await ok(db.rpc('delete_my_account'));
    },

    async importAll(copy) {
      // The only way past days get in (migrations/20261022000000_import_my_data.sql).
      const { data, error } = await db.rpc('import_my_data', { copy });
      if (error) throw error;
      return Number(data ?? 0);
    },
  };
}
