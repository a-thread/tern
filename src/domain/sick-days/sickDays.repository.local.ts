import type { LocalDb } from '@shared/backend/localDb';
import type { SickDaysRepository } from './sickDays.repository';

// The phone-first sync carries these to tern.sick_days, as it does rest days.
export function createLocalSickDaysRepository(db: LocalDb): SickDaysRepository {
  return {
    async load(from, to) {
      return (
        await db.all<{ day: string }>(
          'SELECT day FROM sick_days WHERE day BETWEEN ? AND ?',
          [from, to],
        )
      ).map((r) => r.day);
    },
    async add(day) {
      await db.run('INSERT OR IGNORE INTO sick_days (day) VALUES (?)', [day]);
    },
    async remove(day) {
      await db.run('DELETE FROM sick_days WHERE day = ?', [day]);
    },
  };
}
