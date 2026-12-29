import type { WeightEntry } from './weightEntry';

export type WeightRow = { id: string; lb: number; logged_at: string };

export const rowToWeight = (row: WeightRow): WeightEntry => ({
  id: row.id,
  lb: row.lb,
  loggedAt: row.logged_at,
});
