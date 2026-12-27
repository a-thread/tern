import fs from 'fs';
import path from 'path';

import { createMigratedSqlJsDb } from './localDb.sqljs';
import { DataTables } from './dataTables';

// Tables on the phone that aren't a person's logged data.
const NOT_DATA = ['settings', 'meta', 'sync_outbox'];

const migrations = path.join(__dirname, '../../../supabase/migrations');
const sql = fs
  .readdirSync(migrations)
  .filter((f) => f.endsWith('.sql'))
  .sort()
  .map((f) => fs.readFileSync(path.join(migrations, f), 'utf8'));

/** The newest definition of `import_my_data`, which older app versions restore through. */
const latestImport = sql
  .filter((s) => s.includes('function tern.import_my_data'))
  .at(-1)!;

type SyncTable = { key: string[]; conflict: string[]; migration: string };

/** Every row put into `tern.sync_tables`, which `sync_push` refuses any other table without. */
const syncTables = new Map<string, SyncTable>();
for (const s of sql) {
  for (const insert of s.match(/insert into tern\.sync_tables[^;]*;/g) ?? []) {
    for (const [, name, key, conflict] of insert.matchAll(
      /\(\s*'(\w+)',\s*'\{([^}]*)\}',\s*'\{([^}]*)\}'\s*\)/g,
    )) {
      const list = (v: string) => (v ? v.split(',') : []);
      syncTables.set(name, {
        key: list(key),
        conflict: list(conflict),
        migration: s,
      });
    }
  }
}

describe('the data table registry', () => {
  it('lists every table on the phone that holds logged data', async () => {
    const db = await createMigratedSqlJsDb();
    const tables = (
      await db.all<{ name: string }>(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'",
      )
    )
      .map((t) => t.name)
      .filter((name) => !NOT_DATA.includes(name));
    expect(tables.sort()).toEqual(DataTables.ALL.map((t) => t.table).sort());
  });

  it.each(DataTables.ALL.map((t) => [t.table, t] as const))(
    '%s has its columns on the phone, keyed as listed',
    async (table, spec) => {
      const db = await createMigratedSqlJsDb();
      const info = await db.all<{ name: string; pk: number }>(
        `PRAGMA table_info(${table})`,
      );
      const names = info.map((c) => c.name);
      for (const column of spec.columns) expect(names).toContain(column);
      const pk = info.filter((c) => c.pk > 0).map((c) => c.name);
      expect(pk.sort()).toEqual([...spec.key].sort());
    },
  );

  it.each(['settings', ...DataTables.ALL.map((t) => t.table)])(
    '%s notes its changes for syncing',
    async (table) => {
      const db = await createMigratedSqlJsDb();
      const triggers = await db.all<{ name: string }>(
        "SELECT name FROM sqlite_master WHERE type = 'trigger' AND tbl_name = ?",
        [table],
      );
      expect(triggers.map((t) => t.name).sort()).toEqual(
        ['delete', 'insert', 'update'].map((e) => `${table}_sync_${e}`),
      );
    },
  );

  it.each(DataTables.ALL.map((t) => [t.table, t] as const))(
    '%s exists in the account and is read by import_my_data',
    (table, spec) => {
      expect(sql.some((s) => s.includes(`create table tern.${table} (`))).toBe(
        true,
      );
      expect(latestImport).toContain(`copy -> '${spec.list}'`);
    },
  );

  it.each(DataTables.ALL.map((t) => [t.table, t] as const))(
    '%s is a sync table in the account, keyed as listed',
    (table, spec) => {
      const synced = syncTables.get(table);
      expect(synced).toBeDefined();
      expect(synced!.key).toEqual([...spec.key]);
      expect(synced!.conflict).toEqual(
        spec.key.join() === 'id' ? ['id'] : ['user_id', ...spec.key],
      );
      // The loop in 20261129000000_phone_first_sync.sql, or the same setup by hand.
      expect(
        synced!.migration.includes(
          'for t in select name from tern.sync_tables loop',
        ) ||
          synced!.migration.includes(
            `alter table tern.${table} add column synced_at`,
          ),
      ).toBe(true);
    },
  );
});
