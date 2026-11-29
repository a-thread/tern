import type { LocalDb } from '@shared/backend/localDb';
import type { DayNotesRepository } from './dayNotes.repository';
import { rowToDayNote, type DayNoteRow } from './models/dayNoteRow';

export function createLocalDayNotesRepository(db: LocalDb): DayNotesRepository {
  return {
    async load(from, to) {
      return (
        await db.all<DayNoteRow>(
          'SELECT day, note FROM day_notes WHERE day BETWEEN ? AND ? ORDER BY day',
          [from, to],
        )
      ).map(rowToDayNote);
    },
    async save(note) {
      // One row per day: writing again replaces it.
      await db.run(
        'INSERT OR REPLACE INTO day_notes (day, note, updated_at) VALUES (?, ?, ?)',
        [note.day, note.text, new Date().toISOString()],
      );
    },
    async remove(day) {
      await db.run('DELETE FROM day_notes WHERE day = ?', [day]);
    },
  };
}
