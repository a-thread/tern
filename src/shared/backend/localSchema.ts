import { DataTables } from './dataTables';

/**
 * Notes each insert, update and delete in `sync_outbox`, while the phone syncs with an
 * account (`meta.sync_user`) and isn't applying the account's own changes (`sync_applying`).
 * A table added later gets these in its own migration step.
 */
function outboxTriggers(table: string, key: readonly string[]): string[] {
  const keyOf = (row: 'NEW' | 'OLD') =>
    `json_object(${key.map((k) => `'${k}', ${row}.${k}`).join(', ')})`;
  const when = `WHEN EXISTS (SELECT 1 FROM meta WHERE key = 'sync_user')
      AND NOT EXISTS (SELECT 1 FROM meta WHERE key = 'sync_applying')`;
  return (['INSERT', 'UPDATE', 'DELETE'] as const).map(
    (event) =>
      `CREATE TRIGGER ${table}_sync_${event.toLowerCase()} AFTER ${event} ON ${table}
       ${when}
       BEGIN
         INSERT INTO sync_outbox (tbl, key)
         VALUES ('${table}', ${keyOf(event === 'DELETE' ? 'OLD' : 'NEW')});
       END`,
  );
}

/**
 * Mirrors `supabase/migrations/` minus `user_id`. Append only: never edit a shipped migration,
 * since phones that ran it won't run it again.
 */
export class LocalSchema {
  static readonly FILE_NAME = 'tern.db';

  static readonly MIGRATIONS: readonly string[] = [
    // 1: everything the app stores
    `CREATE TABLE meta (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);

     CREATE TABLE settings (
       id INTEGER PRIMARY KEY CHECK (id = 1),
       data TEXT NOT NULL,
       updated_at TEXT NOT NULL
     );

     CREATE TABLE food_entries (
       id TEXT PRIMARY KEY NOT NULL,
       logged_on TEXT NOT NULL,
       meal TEXT NOT NULL,
       name TEXT NOT NULL,
       brand TEXT,
       servings REAL NOT NULL,
       serving_label TEXT NOT NULL,
       calories REAL NOT NULL,
       protein REAL NOT NULL,
       carbs REAL NOT NULL,
       fat REAL NOT NULL,
       tier INTEGER NOT NULL,
       tier_overridden INTEGER NOT NULL DEFAULT 0,
       measure TEXT,
       created_at TEXT NOT NULL
     );
     CREATE INDEX food_entries_logged_on ON food_entries (logged_on);
     CREATE TABLE skipped_meals (
       day TEXT NOT NULL,
       meal TEXT NOT NULL,
       PRIMARY KEY (day, meal)
     );

     CREATE TABLE saved_meals (
       id TEXT PRIMARY KEY NOT NULL,
       name TEXT NOT NULL,
       items TEXT NOT NULL,
       created_at TEXT NOT NULL,
       updated_at TEXT NOT NULL
     );

     CREATE TABLE weight_entries (
       id TEXT PRIMARY KEY NOT NULL,
       lb REAL NOT NULL,
       logged_at TEXT NOT NULL
     );
     CREATE INDEX weight_entries_logged_at ON weight_entries (logged_at);
     CREATE TABLE skipped_weigh_ins (day TEXT PRIMARY KEY NOT NULL);

     CREATE TABLE waypoint_events (
       source TEXT NOT NULL,
       day TEXT NOT NULL,
       points INTEGER NOT NULL,
       PRIMARY KEY (source, day)
     );
     CREATE INDEX waypoint_events_day ON waypoint_events (day);

     CREATE TABLE rest_days (day TEXT PRIMARY KEY NOT NULL);

     CREATE TABLE medication_doses (
       medication_id TEXT NOT NULL,
       day TEXT NOT NULL,
       PRIMARY KEY (medication_id, day)
     );

     CREATE TABLE water_entries (
       id TEXT PRIMARY KEY NOT NULL,
       oz REAL NOT NULL,
       logged_on TEXT NOT NULL,
       logged_at TEXT NOT NULL
     );
     CREATE INDEX water_entries_logged_on ON water_entries (logged_on);

     CREATE TABLE mood_checkins (
       day TEXT PRIMARY KEY NOT NULL,
       mood INTEGER NOT NULL,
       stress INTEGER NOT NULL,
       updated_at TEXT NOT NULL
     );

     CREATE TABLE meal_checkins (
       day TEXT NOT NULL,
       meal TEXT NOT NULL,
       fullness INTEGER NOT NULL,
       feeling INTEGER NOT NULL,
       note TEXT,
       updated_at TEXT NOT NULL,
       PRIMARY KEY (day, meal)
     );

     CREATE TABLE movement_entries (
       id TEXT PRIMARY KEY NOT NULL,
       day TEXT NOT NULL,
       activity TEXT NOT NULL,
       minutes INTEGER NOT NULL,
       effort TEXT,
       distance_m REAL,
       logged_at TEXT NOT NULL
     );
     CREATE INDEX movement_entries_day ON movement_entries (day)`,

    // 2: meta, for phones that ran an earlier step 1 without it (it was added to step 1
    // before release). Phones that already have it from step 1 skip it.
    `CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL)`,

    // 3: a free-text note per day
    `CREATE TABLE day_notes (
       day TEXT PRIMARY KEY NOT NULL,
       note TEXT NOT NULL,
       updated_at TEXT NOT NULL
     )`,

    // 4: how many servings a saved meal makes (more than 1 is a recipe)
    `ALTER TABLE saved_meals ADD COLUMN servings INTEGER NOT NULL DEFAULT 1`,

    // 5: a walk logged as steps instead of minutes
    `ALTER TABLE movement_entries ADD COLUMN steps INTEGER`,

    // 6: a food added by hand for a barcode Open Food Facts didn't have
    `CREATE TABLE barcode_foods (
       barcode TEXT PRIMARY KEY NOT NULL,
       item TEXT NOT NULL,
       updated_at TEXT NOT NULL
     )`,

    // 7: changes waiting to sync to the account (src/shared/backend/sync/syncEngine.ts)
    [
      `CREATE TABLE sync_outbox (
         seq INTEGER PRIMARY KEY AUTOINCREMENT,
         tbl TEXT NOT NULL,
         key TEXT NOT NULL
       )`,
      ...outboxTriggers('settings', []),
      ...outboxTriggers('food_entries', ['id']),
      ...outboxTriggers('weight_entries', ['id']),
      ...outboxTriggers('waypoint_events', ['source', 'day']),
      ...outboxTriggers('rest_days', ['day']),
      ...outboxTriggers('saved_meals', ['id']),
      ...outboxTriggers('medication_doses', ['medication_id', 'day']),
      ...outboxTriggers('water_entries', ['id']),
      ...outboxTriggers('mood_checkins', ['day']),
      ...outboxTriggers('meal_checkins', ['day', 'meal']),
      ...outboxTriggers('skipped_meals', ['day', 'meal']),
      ...outboxTriggers('skipped_weigh_ins', ['day']),
      ...outboxTriggers('movement_entries', ['id']),
      ...outboxTriggers('day_notes', ['day']),
      ...outboxTriggers('barcode_foods', ['barcode']),
    ].join(';\n'),

    // 8: grams of fiber in one serving; null when the food had no figure
    `ALTER TABLE food_entries ADD COLUMN fiber REAL`,

    // 9: digestion, each one rated 1 to 5; several a day
    [
      `CREATE TABLE digestion_entries (
         id TEXT PRIMARY KEY NOT NULL,
         day TEXT NOT NULL,
         rating INTEGER NOT NULL,
         logged_at TEXT NOT NULL
       )`,
      `CREATE INDEX digestion_entries_day ON digestion_entries (day)`,
      ...outboxTriggers('digestion_entries', ['id']),
    ].join(';\n'),

    // 10: food planned ahead, not yet eaten
    `ALTER TABLE food_entries ADD COLUMN planned INTEGER NOT NULL DEFAULT 0`,

    // 11: nights logged or rated by hand, one per day it ended; times null for a rating alone
    [
      `CREATE TABLE sleep_nights (
         day TEXT PRIMARY KEY NOT NULL,
         bed_at TEXT,
         wake_at TEXT,
         rating INTEGER,
         updated_at TEXT NOT NULL
       )`,
      ...outboxTriggers('sleep_nights', ['day']),
    ].join(';\n'),

    // 12: days marked unwell
    [
      `CREATE TABLE unwell_days (day TEXT PRIMARY KEY NOT NULL)`,
      ...outboxTriggers('unwell_days', ['day']),
    ].join(';\n'),
  ];

  /** Every table holding the person's data, for export and "delete my data". */
  static readonly DATA_TABLES: readonly string[] = [
    'settings',
    ...DataTables.ALL.map((t) => t.table),
  ];
}
