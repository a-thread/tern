/**
 * A night someone logged or rated by hand, filed under the day it ended. Times are both set or
 * both null: null means it only rates the night the health app read.
 */
export type SleepEntry = {
  day: string;
  bedAt: string | null;
  wakeAt: string | null;
  rating: number | null;
  updatedAt: string;
};

/** A `sleep_nights` row. */
export type SleepRow = {
  day: string;
  bed_at: string | null;
  wake_at: string | null;
  rating: number | null;
  updated_at: string;
};

export const rowToSleepEntry = (row: SleepRow): SleepEntry => ({
  day: row.day,
  bedAt: row.bed_at,
  wakeAt: row.wake_at,
  rating: row.rating === null ? null : Number(row.rating),
  updatedAt: row.updated_at,
});
