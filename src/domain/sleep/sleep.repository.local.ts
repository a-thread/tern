import type { LocalDb } from '@shared/backend/localDb';
import type { SleepRepository } from './sleep.repository';
import { rowToSleepEntry, type SleepRow } from './models/sleepEntry';

export function createLocalSleepRepository(db: LocalDb): SleepRepository {
  return {
    async load(from, to) {
      return (
        await db.all<SleepRow>(
          `SELECT day, bed_at, wake_at, rating, updated_at FROM sleep_nights
           WHERE day BETWEEN ? AND ? ORDER BY day`,
          [from, to],
        )
      ).map(rowToSleepEntry);
    },
    async save(entry) {
      await db.run(
        `INSERT OR REPLACE INTO sleep_nights (day, bed_at, wake_at, rating, updated_at)
         VALUES (?, ?, ?, ?, ?)`,
        [entry.day, entry.bedAt, entry.wakeAt, entry.rating, entry.updatedAt],
      );
    },
    async remove(day) {
      await db.run('DELETE FROM sleep_nights WHERE day = ?', [day]);
    },
  };
}
