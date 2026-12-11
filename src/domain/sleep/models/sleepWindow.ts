import { addDays, dayKey, parseDayKey } from '@shared/utils/date';
import type { SleepSample } from './sleepSample';

/**
 * The window a read covers: from noon the day before `from` (a night filed under `from` starts
 * the evening before) to the end of `to`.
 */
export function sleepWindow(from: string, to: string): [Date, Date] {
  const start = parseDayKey(addDays(from, -1));
  start.setHours(12);
  return [start, parseDayKey(addDays(to, 1))];
}

/** The night a sample belongs to: its end day, or the next day when it ended after noon, so a night's pre-midnight part is cached with it. */
export function sampleDay(s: SleepSample) {
  const end = new Date(s.end);
  const day = dayKey(end);
  return end.getHours() >= 12 ? addDays(day, 1) : day;
}
