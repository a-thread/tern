import type { DayNote } from './dayNote';

/** A `day_notes` row. */
export type DayNoteRow = { day: string; note: string };

export const rowToDayNote = (row: DayNoteRow): DayNote => ({
  day: row.day,
  text: row.note,
});
