import type { MoodEntry } from './moodEntry';

/** A `mood_checkins` row. */
export type MoodRow = { day: string; mood: number; stress: number };

export const rowToMood = (row: MoodRow): MoodEntry => ({
  day: row.day,
  mood: Number(row.mood),
  stress: Number(row.stress),
});
