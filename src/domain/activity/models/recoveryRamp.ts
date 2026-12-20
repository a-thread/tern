import { addDays } from '@shared/utils/date';
import { StepGoal } from '../../settings/models/stepGoalHistory';

export class RecoveryRamp {
  /** Share of the user's goal on the first day after unwell days. */
  static readonly START_SHARE = 0.5;
  /** Unwell days in a row add this many days to the climb, up to MAX_DAYS. */
  static readonly BASE_DAYS = 2;
  static readonly MAX_DAYS = 7;
  /** Eased goals are rounded to this many steps. */
  static readonly ROUND = 100;
}

/**
 * Share of the goal (under 1) for each day still easing back, from the unwell days alone: the
 * climb after n unwell days in a row takes min(MAX_DAYS, BASE_DAYS + n) days and is full on its
 * last. A new run mid-climb restarts no lower than where the climb was. A goal change since the
 * run began (`changedOn`) cancels it. Days not listed are at the full goal.
 */
export function rampShares(
  unwellDays: ReadonlySet<string>,
  changedOn: readonly string[],
  from: string,
  to: string,
): Map<string, number> {
  const shares = new Map<string, number>();
  let level = 1;
  let run = 0;
  let runStart = '';
  let start = 1;
  let length = 0;
  let step = 0;
  for (let d = from; d <= to; d = addDays(d, 1)) {
    if (unwellDays.has(d)) {
      if (run === 0) runStart = d;
      run += 1;
      continue;
    }
    if (run > 0) {
      length = Math.min(RecoveryRamp.MAX_DAYS, RecoveryRamp.BASE_DAYS + run);
      start =
        level < 1
          ? Math.max(RecoveryRamp.START_SHARE, level)
          : RecoveryRamp.START_SHARE;
      step = 0;
      run = 0;
    }
    const cancelled = changedOn.some((c) => c >= runStart && c <= d);
    step += 1;
    if (length > 0 && step < length && !cancelled) {
      level = start + ((1 - start) * (step - 1)) / (length - 1);
      shares.set(d, level);
    } else {
      level = 1;
      length = 0;
    }
  }
  return shares;
}

/** The goal at `share` of itself, never above it and never below the lowest goal allowed. */
export function easedGoal(goal: number, share: number): number {
  if (share >= 1) return goal;
  const eased =
    Math.round((goal * share) / RecoveryRamp.ROUND) * RecoveryRamp.ROUND;
  return Math.min(goal, Math.max(eased, StepGoal.MIN));
}

/** The first day at the full goal after today: unwell days marked ahead don't count as one. */
export function fullGoalDay(
  unwellDays: ReadonlySet<string>,
  changedOn: readonly string[],
  from: string,
  today: string,
): string {
  const shares = rampShares(
    unwellDays,
    changedOn,
    from,
    addDays(today, RecoveryRamp.MAX_DAYS),
  );
  let d = addDays(today, 1);
  while (shares.has(d) || unwellDays.has(d)) d = addDays(d, 1);
  return d;
}
