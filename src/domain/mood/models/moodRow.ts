import type { MoodEntry } from './moodEntry';

export type MoodRow = { day: string; mood: number; stress: number };

export const rowToMood = (row: MoodRow): MoodEntry => ({
  day: row.day,
  mood: Number(row.mood),
  stress: Number(row.stress),
});
