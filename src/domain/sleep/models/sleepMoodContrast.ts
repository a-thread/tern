import type { MoodEntry } from '../../mood/models/moodEntry';
import type { QuietHours } from '../../settings/models/quietHours';
import { isNap } from './isNap';
import type { SleepNight } from './sleepNight';

export class SleepMood {
  static readonly SHORT_MINUTES = 6 * 60;
  static readonly MIN_NIGHTS = 14;
  static readonly MIN_PER_GROUP = 4;
  /** On the 1 to 10 mood scale; anything smaller is likely chance. */
  static readonly MIN_DIFFERENCE = 1;
}

const mean = (values: readonly number[]) =>
  values.reduce((sum, v) => sum + v, 0) / values.length;

/** Average mood on days after short nights and after longer ones; null when there's too little to compare or they barely differ. */
export function sleepMoodContrast(
  nights: Readonly<Record<string, SleepNight>>,
  moods: readonly Pick<MoodEntry, 'day' | 'mood'>[],
  usual: QuietHours | null,
): { short: number; longer: number; nights: number } | null {
  const short: number[] = [];
  const longer: number[] = [];
  for (const { day, mood } of moods) {
    const night = nights[day];
    if (!night?.times || isNap(night, usual)) continue;
    (night.times.asleepMinutes < SleepMood.SHORT_MINUTES ? short : longer).push(
      mood,
    );
  }
  const count = short.length + longer.length;
  if (
    count < SleepMood.MIN_NIGHTS ||
    Math.min(short.length, longer.length) < SleepMood.MIN_PER_GROUP
  )
    return null;
  const out = { short: mean(short), longer: mean(longer), nights: count };
  return Math.abs(out.short - out.longer) >= SleepMood.MIN_DIFFERENCE
    ? out
    : null;
}
