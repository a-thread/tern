import type { DigestionEntry } from './digestionEntry';

/** A `digestion_entries` row. */
export type DigestionRow = {
  id: string;
  day: string;
  rating: number;
  logged_at: string;
};

export const rowToDigestion = (row: DigestionRow): DigestionEntry => ({
  id: row.id,
  day: row.day,
  rating: Number(row.rating),
  loggedAt: row.logged_at,
});
