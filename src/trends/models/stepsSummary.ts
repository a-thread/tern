import { DayState } from '@shared/models/dayState';
import {
  addsToStreak,
  isHold,
  type DayRecord,
} from '../../domain/activity/models/dayRecord';

/** Counted the same way as `computeStreak`. */
export function longestConsecutiveStreak(
  days: readonly Pick<DayRecord, 'state' | 'reachedGoal' | 'isToday'>[],
): number {
  let longest = 0;
  let current = 0;
  for (const d of days) {
    if (addsToStreak(d)) {
      current += 1;
      longest = Math.max(longest, current);
    } else if (!isHold(d.state) && d.state !== DayState.Frozen && !d.isToday) {
      current = 0;
    }
  }
  return longest;
}

/** Days held in `state` with the goal missed: one reached anyway already counts as a goal day. */
export function countHeldDays(
  days: readonly Pick<DayRecord, 'state' | 'reachedGoal'>[],
  state: DayState.Rest | DayState.Unwell,
): number {
  return days.filter((d) => d.state === state && !d.reachedGoal).length;
}

export type StepsSummary = {
  /** Mean steps over days that have step data; null when there are none. */
  average: number | null;
  /** Change versus the same-length period before it, in percent; null when either has no data. */
  changePct: number | null;
};

const mean = (days: DayRecord[]): number | null => {
  const withData = days.filter((d) => d.steps > 0);
  if (!withData.length) return null;
  return withData.reduce((sum, d) => sum + d.steps, 0) / withData.length;
};

/** Average steps over the last `n` days of `days` (oldest to newest), and how it compares with the `n` before. */
export function summarizeSteps(days: DayRecord[], n: number): StepsSummary {
  const current = mean(days.slice(-n));
  const previousDays = days.slice(-2 * n, -n);
  const previous = previousDays.length === n ? mean(previousDays) : null;
  return {
    average: current === null ? null : Math.round(current),
    changePct:
      current === null || previous === null
        ? null
        : Math.round(((current - previous) / previous) * 100),
  };
}
