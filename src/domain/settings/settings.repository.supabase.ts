import type { TernClient } from '@shared/backend/supabase';
import { ok, rows } from '@shared/backend/query';
import { SettingsShape, type AppSettings } from './models/appSettings';
import type { SettingsRepository } from './settings.repository';
import { DataTables } from '@shared/backend/dataTables';

export function createSupabaseSettingsRepository(
  db: TernClient,
): SettingsRepository {
  return {
    async load() {
      const { data, error } = await db
        .from('settings')
        .select('data')
        .maybeSingle();
      if (error) throw error;
      return data
        ? (SettingsShape.read(data.data) as Partial<AppSettings> | null)
        : null;
    },
    async save(settings) {
      // user_id defaults to auth.uid(); it's the primary key, so this upserts.
      await ok(
        db.from('settings').upsert(
          {
            data: SettingsShape.stamp(settings),
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id' },
        ),
      );
    },
    async hasLoggedAnything() {
      const found = await Promise.all(
        // A row in any table of logged data means the account is in use.
        DataTables.ALL.map(({ table }) =>
          rows(db.from(table).select('user_id').limit(1)),
        ),
      );
      return found.some((r) => r.length > 0);
    },
  };
}
