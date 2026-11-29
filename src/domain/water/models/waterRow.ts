import type { WaterEntry } from './waterEntry';

/** A `water_entries` row. */
export type WaterRow = {
  id: string;
  oz: number;
  logged_on: string;
  logged_at: string;
};

export const rowToWater = (row: WaterRow): WaterEntry => ({
  id: row.id,
  oz: Number(row.oz),
  loggedOn: row.logged_on,
  loggedAt: row.logged_at,
});
