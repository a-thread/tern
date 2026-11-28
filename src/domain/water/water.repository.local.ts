import type { LocalDb } from '@shared/backend/localDb';
import type { WaterRepository } from './water.repository';
import type { WaterEntry } from './models/waterEntry';

type WaterRow = {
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

export function createLocalWaterRepository(db: LocalDb): WaterRepository {
  return {
    async load(from, to) {
      return (
        await db.all<Parameters<typeof rowToWater>[0]>(
          `SELECT id, oz, logged_on, logged_at FROM water_entries
           WHERE logged_on BETWEEN ? AND ? ORDER BY logged_at`,
          [from, to],
        )
      ).map(rowToWater);
    },
    async add(entry) {
      await db.run(
        'INSERT INTO water_entries (id, oz, logged_on, logged_at) VALUES (?, ?, ?, ?)',
        [entry.id, entry.oz, entry.loggedOn, entry.loggedAt],
      );
    },
    async remove(id) {
      await db.run('DELETE FROM water_entries WHERE id = ?', [id]);
    },
  };
}
