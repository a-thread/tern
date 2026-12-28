import {
  Activity,
  Effort,
  type MovementEntry,
  MovementSource,
} from './movementEntry';

/** A `movement_entries` row. Activity and effort stay strings until they're checked. */
export type MovementRow = {
  id: string;
  day: string;
  activity: string;
  minutes: number;
  effort: string | null;
  distance_m: number | null;
  steps?: number | null;
  logged_at: string;
};

class KnownValues {
  static readonly ACTIVITIES = new Set<string>(Object.values(Activity));
  static readonly EFFORTS = new Set<string>(Object.values(Effort));
}

export const rowToMovement = (row: MovementRow): MovementEntry => ({
  id: row.id,
  day: row.day,
  activity: KnownValues.ACTIVITIES.has(row.activity)
    ? (row.activity as Activity)
    : Activity.Other,
  minutes: Number(row.minutes),
  effort:
    row.effort && KnownValues.EFFORTS.has(row.effort)
      ? (row.effort as Effort)
      : null,
  distanceM: row.distance_m ?? null,
  steps: row.steps ?? null,
  source: MovementSource.Manual,
  loggedAt: row.logged_at,
});
