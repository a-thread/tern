import type { LocalDb } from '@shared/backend/localDb';
import type { DigestionRepository } from './digestion.repository';
import { rowToDigestion, type DigestionRow } from './models/digestionRow';

export function createLocalDigestionRepository(
  db: LocalDb,
): DigestionRepository {
  return {
    async load(from, to) {
      return (
        await db.all<DigestionRow>(
          `SELECT id, day, rating, logged_at FROM digestion_entries
           WHERE day BETWEEN ? AND ? ORDER BY logged_at`,
          [from, to],
        )
      ).map(rowToDigestion);
    },
    async add(entry) {
      await db.run(
        'INSERT INTO digestion_entries (id, day, rating, logged_at) VALUES (?, ?, ?, ?)',
        [entry.id, entry.day, entry.rating, entry.loggedAt],
      );
    },
    async rate(id, rating) {
      await db.run('UPDATE digestion_entries SET rating = ? WHERE id = ?', [
        rating,
        id,
      ]);
    },
    async remove(id) {
      await db.run('DELETE FROM digestion_entries WHERE id = ?', [id]);
    },
  };
}
