import type { LocalDb } from '@shared/backend/localDb';
import type { UnwellDaysRepository } from './unwellDays.repository';

// The phone-first sync carries these to tern.unwell_days, as it does rest days.
export function createLocalUnwellDaysRepository(
  db: LocalDb,
): UnwellDaysRepository {
  return {
    async load(from, to) {
      return (
        await db.all<{ day: string }>(
          'SELECT day FROM unwell_days WHERE day BETWEEN ? AND ?',
          [from, to],
        )
      ).map((r) => r.day);
    },
    async add(day) {
      await db.run('INSERT OR IGNORE INTO unwell_days (day) VALUES (?)', [day]);
    },
    async remove(day) {
      await db.run('DELETE FROM unwell_days WHERE day = ?', [day]);
    },
  };
}
