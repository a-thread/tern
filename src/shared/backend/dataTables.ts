import type { SqlValue } from './localDb';

/** One table of a person's data, the same on the phone and in the account. */
export type DataTable = {
  table: string;
  /** Its list in an export (`ternExport.ts`). */
  list: string;
  /** What makes a row unique for one person (the account adds `user_id`). */
  key: readonly string[];
  /** What an export holds and a restore puts back. */
  columns: readonly string[];
  /** Numbers, which an account's export may hold as strings ("1.50"). */
  numbers?: readonly string[];
  /** Times, rewritten as ISO so they sort with the ones logged on the phone. */
  times?: readonly string[];
  /** Stored as JSON text on the phone, held as values in an export. */
  json?: readonly string[];
  /** True or false, stored as 1 or 0 on the phone. */
  flags?: readonly string[];
  /** Filled in when a file has nothing: an older export, or one from an account. */
  defaults?: Readonly<Record<string, () => SqlValue>>;
};

const now = () => new Date().toISOString();

/**
 * Every table of logged data. Export, restore, delete and "is this account in use" all read
 * this list, so a new table is added here once (and `dataTables.test.ts` checks it was).
 * Settings are one document, not rows, so they're handled on their own.
 */
export class DataTables {
  static readonly ALL = [
    {
      table: 'food_entries',
      list: 'food',
      key: ['id'],
      columns: [
        'id',
        'logged_on',
        'meal',
        'name',
        'brand',
        'servings',
        'serving_label',
        'calories',
        'protein',
        'carbs',
        'fat',
        'tier',
        'tier_overridden',
        'measure',
        'created_at',
      ],
      numbers: ['servings', 'calories', 'protein', 'carbs', 'fat', 'tier'],
      times: ['created_at'],
      json: ['measure'],
      flags: ['tier_overridden'],
      defaults: { created_at: now, tier_overridden: () => 0 },
    },
    {
      table: 'weight_entries',
      list: 'weight',
      key: ['id'],
      columns: ['id', 'lb', 'logged_at'],
      numbers: ['lb'],
      times: ['logged_at'],
    },
    {
      table: 'waypoint_events',
      list: 'waypoints',
      key: ['source', 'day'],
      columns: ['source', 'day', 'points'],
      numbers: ['points'],
    },
    { table: 'rest_days', list: 'restDays', key: ['day'], columns: ['day'] },
    {
      table: 'saved_meals',
      list: 'savedMeals',
      key: ['id'],
      columns: ['id', 'name', 'items', 'servings', 'created_at', 'updated_at'],
      numbers: ['servings'],
      times: ['created_at', 'updated_at'],
      json: ['items'],
      defaults: { servings: () => 1, created_at: now, updated_at: now },
    },
    {
      table: 'medication_doses',
      list: 'medicationDoses',
      key: ['medication_id', 'day'],
      columns: ['medication_id', 'day'],
    },
    {
      table: 'water_entries',
      list: 'waterEntries',
      key: ['id'],
      columns: ['id', 'oz', 'logged_on', 'logged_at'],
      numbers: ['oz'],
      times: ['logged_at'],
    },
    {
      table: 'mood_checkins',
      list: 'moodCheckins',
      key: ['day'],
      columns: ['day', 'mood', 'stress', 'updated_at'],
      numbers: ['mood', 'stress'],
      times: ['updated_at'],
      defaults: { updated_at: now },
    },
    {
      table: 'meal_checkins',
      list: 'mealCheckins',
      key: ['day', 'meal'],
      columns: ['day', 'meal', 'fullness', 'feeling', 'note', 'updated_at'],
      numbers: ['fullness', 'feeling'],
      times: ['updated_at'],
      defaults: { updated_at: now },
    },
    {
      table: 'skipped_meals',
      list: 'skippedMeals',
      key: ['day', 'meal'],
      columns: ['day', 'meal'],
    },
    {
      table: 'skipped_weigh_ins',
      list: 'skippedWeighIns',
      key: ['day'],
      columns: ['day'],
    },
    {
      table: 'movement_entries',
      list: 'movementEntries',
      key: ['id'],
      columns: [
        'id',
        'day',
        'activity',
        'minutes',
        'effort',
        'distance_m',
        'steps',
        'logged_at',
      ],
      numbers: ['minutes', 'distance_m', 'steps'],
      times: ['logged_at'],
    },
    {
      table: 'day_notes',
      list: 'dayNotes',
      key: ['day'],
      columns: ['day', 'note', 'updated_at'],
      times: ['updated_at'],
      defaults: { updated_at: now },
    },
    {
      table: 'barcode_foods',
      list: 'barcodeFoods',
      key: ['barcode'],
      columns: ['barcode', 'item', 'updated_at'],
      times: ['updated_at'],
      json: ['item'],
      defaults: { updated_at: now },
    },
  ] as const satisfies readonly DataTable[];
}

/** An export's list of one table's rows: `food`, `dayNotes`… */
export type DataList = (typeof DataTables.ALL)[number]['list'];

export type DataTableName = (typeof DataTables.ALL)[number]['table'];
