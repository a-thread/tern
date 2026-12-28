import { addDays, dayKey } from '@shared/utils/date';
import { allMealsLogged } from './meals';
import type { FoodEntry, Meal } from './foodEntry';
import { Aim } from '../../settings/models/aim';

export enum EnergyStatus {
  Ready = 'ready',
  Learning = 'learning',
}

/** See docs/adaptive-target.md. */
export class AdaptiveTarget {
  /** Days the estimate looks back over (yesterday and before; today is still being logged). */
  static readonly WINDOW_DAYS = 21;
  /** Fully logged days needed in the window. */
  static readonly MIN_LOGGED_DAYS = 14;
  /** Weigh-ins needed in the window, and in each half of it. */
  static readonly MIN_WEIGH_INS = 6;
  static readonly MIN_WEIGH_INS_PER_HALF = 2;
  /** Roughly the energy in a pound of body weight. */
  static readonly KCAL_PER_LB = 3500;
  /** How far a suggestion may move the target in one week. */
  static readonly MAX_WEEKLY_CHANGE = 100;
  /** The fastest loss a target will aim for: this share of body weight a week. */
  static readonly MAX_LOSS_SHARE = 0.01;
  static readonly FLOOR = 1200;
  /** A cut never takes the target below this share of the energy someone uses. */
  static readonly MIN_SHARE_OF_USE = 0.8;
  /** Already eating less than this a day on logged days: no suggestion lowers the target. */
  static readonly LOW_INTAKE = 1500;
  static readonly ROUND = 50;
  /** A suggestion closer than this to the current target isn't worth offering. */
  static readonly MIN_DIFFERENCE = 50;
  /** Days after an unwell day that also stay out of the intake window. */
  static readonly UNWELL_AFTER_DAYS = 2;
  /** Days the daily weight trend averages over. */
  static readonly TREND_DAYS = 10;
  static readonly AIM_OFFSET: Record<Aim, number> = {
    [Aim.Lose]: -500,
    [Aim.LoseSlowly]: -250,
    [Aim.Maintain]: 0,
    [Aim.Gain]: 250,
  };
}

type Weigh = { lb: number; loggedAt: string };
type Logged = Pick<FoodEntry, 'meal' | 'calories' | 'servings'>;

/**
 * Interpolated, then smoothed over `TREND_DAYS`. Unlike the chart's per-weigh-in trend this
 * moves per day, so a change over the window is a change over that many days.
 */
export function dailyTrend(
  weighs: readonly Weigh[],
  from: string,
  to: string,
): Record<string, number> {
  const byDay = new Map<string, number[]>();
  for (const w of weighs) {
    const d = dayKey(new Date(w.loggedAt));
    if (d > to) continue;
    byDay.set(d, [...(byDay.get(d) ?? []), w.lb]);
  }
  const days = [...byDay.keys()].sort();
  if (!days.length) return {};
  const reading = new Map(
    days.map((d) => [
      d,
      byDay.get(d)!.reduce((a, b) => a + b, 0) / byDay.get(d)!.length,
    ]),
  );

  const alpha = 2 / (AdaptiveTarget.TREND_DAYS + 1);
  const out: Record<string, number> = {};
  let trend: number | null = null;
  let prevDay = days[0];
  let next = 1;
  for (let d = days[0]; d <= to; d = addDays(d, 1)) {
    while (next < days.length && days[next] < d) next++;
    let value: number;
    if (reading.has(d)) {
      value = reading.get(d)!;
      prevDay = d;
    } else if (next < days.length) {
      // On the line between the last weigh-in and the next one.
      const a = reading.get(prevDay)!;
      const b = reading.get(days[next])!;
      const span = daysBetween(prevDay, days[next]);
      value = a + ((b - a) * daysBetween(prevDay, d)) / span;
    } else {
      value = reading.get(prevDay)!;
    }
    trend = trend === null ? value : trend + alpha * (value - trend);
    if (d >= from) out[d] = trend;
  }
  return out;
}

const daysBetween = (a: string, b: string) =>
  Math.round(
    (Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86_400_000,
  );

/** Unwell days and the days right after them, which eating isn't read from. */
export function unwellExclusion(unwellDays: Iterable<string>): Set<string> {
  const out = new Set<string>();
  for (const d of unwellDays) {
    for (let i = 0; i <= AdaptiveTarget.UNWELL_AFTER_DAYS; i++) {
      out.add(addDays(d, i));
    }
  }
  return out;
}

/**
 * Food in two meals, or every core meal accounted for, outside `excluded`. Empty days are
 * never read as zero.
 */
export function completeDays(
  byDay: Record<string, readonly Logged[]>,
  skippedByDay: Record<string, readonly Meal[]> = {},
  excluded: ReadonlySet<string> = new Set(),
): string[] {
  return Object.keys(byDay)
    .filter((d) => {
      if (excluded.has(d)) return false;
      const entries = byDay[d];
      if (!entries.length) return false;
      const meals = new Set(entries.map((e) => e.meal));
      return (
        meals.size >= 2 ||
        allMealsLogged(entries as FoodEntry[], skippedByDay[d] ?? [])
      );
    })
    .sort();
}

export type BurnEstimate =
  | {
      status: EnergyStatus.Ready;
      /** Calories burned per day. */
      kcal: number;
      low: number;
      high: number;
      meanIntake: number;
      /** Change in trend weight over the window, in pounds (negative is a loss). */
      trendChangeLb: number;
      /** The same change per week, from the days the trend covers. */
      weeklyChangeLb: number;
      loggedDays: number;
      weightLb: number;
    }
  | {
      status: EnergyStatus.Learning;
      loggedDays: number;
      neededDays: number;
      weighIns: number;
      neededWeighIns: number;
    };

/** Average intake minus the energy the trend weight gained; "learning" until there's enough data. */
export function estimateBurn(input: {
  foodByDay: Record<string, readonly Logged[]>;
  skippedByDay?: Record<string, readonly Meal[]>;
  weighs: readonly Weigh[];
  today: string;
  /** Days eating isn't read from (see `unwellExclusion`); weigh-ins stay. */
  excludedDays?: ReadonlySet<string>;
}): BurnEstimate {
  const to = addDays(input.today, -1);
  // WINDOW_DAYS of change: the trend from the day before the window to yesterday.
  const from = addDays(input.today, -(AdaptiveTarget.WINDOW_DAYS + 1));
  const mid = addDays(from, Math.floor(AdaptiveTarget.WINDOW_DAYS / 2));

  const inWindow = (d: string) => d >= from && d <= to;
  const logged = completeDays(
    input.foodByDay,
    input.skippedByDay,
    input.excludedDays,
  ).filter(inWindow);
  const weighDays = input.weighs
    .map((w) => dayKey(new Date(w.loggedAt)))
    .filter(inWindow);
  const firstHalf = weighDays.filter((d) => d < mid).length;
  const secondHalf = weighDays.length - firstHalf;

  const enough =
    logged.length >= AdaptiveTarget.MIN_LOGGED_DAYS &&
    weighDays.length >= AdaptiveTarget.MIN_WEIGH_INS &&
    firstHalf >= AdaptiveTarget.MIN_WEIGH_INS_PER_HALF &&
    secondHalf >= AdaptiveTarget.MIN_WEIGH_INS_PER_HALF;
  if (!enough) {
    return {
      status: EnergyStatus.Learning,
      loggedDays: logged.length,
      neededDays: AdaptiveTarget.MIN_LOGGED_DAYS,
      weighIns: weighDays.length,
      neededWeighIns: AdaptiveTarget.MIN_WEIGH_INS,
    };
  }

  const trend = dailyTrend(input.weighs, from, to);
  // The trend starts at the first weigh-in, possibly mid-window: change and intake cover only that stretch.
  const startDay =
    trend[from] === undefined ? Object.keys(trend).sort()[0] : from;
  const span = daysBetween(startDay, to);
  const change = trend[to] - trend[startDay];
  const end = trend[to];

  const counted = logged.filter((d) => d >= startDay);
  const intakes = (counted.length ? counted : logged).map((d) =>
    input.foodByDay[d].reduce((sum, e) => sum + e.calories * e.servings, 0),
  );
  const mean = intakes.reduce((a, b) => a + b, 0) / intakes.length;
  const kcal = mean - (change * AdaptiveTarget.KCAL_PER_LB) / span;

  // How sure: the spread of daily intake, plus a little for the weight trend.
  const sd = Math.sqrt(
    intakes.reduce((s, x) => s + (x - mean) ** 2, 0) / intakes.length,
  );
  const margin = Math.round((1.96 * sd) / Math.sqrt(intakes.length) + 50);

  return {
    status: EnergyStatus.Ready,
    kcal: Math.round(kcal),
    low: Math.round(kcal - margin),
    high: Math.round(kcal + margin),
    meanIntake: Math.round(mean),
    trendChangeLb: Math.round(change * 10) / 10,
    weeklyChangeLb: (change * 7) / span,
    loggedDays: logged.length,
    weightLb: end,
  };
}

/** Recent eating and weight change, used to hold back cuts. */
export type RecentPattern = { meanIntake: number; weeklyChangeLb: number };

/** Already eating little, or already losing as fast as a target aims for. */
export function holdsCuts(recent: RecentPattern, weightLb: number): boolean {
  const lossLb = -recent.weeklyChangeLb;
  return (
    recent.meanIntake < AdaptiveTarget.LOW_INTAKE ||
    lossLb >= weightLb * AdaptiveTarget.MAX_LOSS_SHARE
  );
}

/** Burn plus the aim's offset. Only cuts are limited or held back; a rise never is. */
export function suggestTarget(
  burnKcal: number,
  aim: Aim,
  currentTarget: number,
  weightLb: number,
  recent?: RecentPattern,
): number {
  const fastest =
    (weightLb * AdaptiveTarget.MAX_LOSS_SHARE * AdaptiveTarget.KCAL_PER_LB) / 7;
  // Rounded up so rounding the result can't dip below it.
  const lowest =
    Math.ceil(
      Math.max(
        AdaptiveTarget.FLOOR,
        burnKcal * AdaptiveTarget.MIN_SHARE_OF_USE,
        burnKcal - fastest,
      ) / AdaptiveTarget.ROUND,
    ) * AdaptiveTarget.ROUND;
  let target = burnKcal + AdaptiveTarget.AIM_OFFSET[aim];
  // A target already below this is left alone, not raised.
  target = Math.max(target, Math.min(currentTarget, lowest));
  if (recent && holdsCuts(recent, weightLb))
    target = Math.max(target, currentTarget);
  target = Math.min(
    Math.max(target, currentTarget - AdaptiveTarget.MAX_WEEKLY_CHANGE),
    currentTarget + AdaptiveTarget.MAX_WEEKLY_CHANGE,
  );
  return Math.round(target / AdaptiveTarget.ROUND) * AdaptiveTarget.ROUND;
}

/** The aim asked for a lower target and the limits left it where it was. */
export function cutHeldBack(
  burnKcal: number,
  aim: Aim,
  currentTarget: number,
  weightLb: number,
  recent: RecentPattern,
): boolean {
  const asked = burnKcal + AdaptiveTarget.AIM_OFFSET[aim];
  const given = suggestTarget(burnKcal, aim, currentTarget, weightLb, recent);
  return (
    worthSuggesting(asked, currentTarget) &&
    asked < currentTarget &&
    !worthSuggesting(given, currentTarget)
  );
}

export const worthSuggesting = (suggested: number, currentTarget: number) =>
  Math.abs(suggested - currentTarget) >= AdaptiveTarget.MIN_DIFFERENCE;

export type EnergyWeek = {
  weekEnd: string;
  burn: number | null;
  intake: number | null;
};

/** Oldest first; burn is null while still learning. */
export function weeklyEnergy(input: {
  foodByDay: Record<string, readonly Logged[]>;
  skippedByDay?: Record<string, readonly Meal[]>;
  weighs: readonly Weigh[];
  today: string;
  weeks: number;
  excludedDays?: ReadonlySet<string>;
}): EnergyWeek[] {
  const complete = new Set(
    completeDays(input.foodByDay, input.skippedByDay, input.excludedDays),
  );
  return Array.from({ length: input.weeks }, (_, k) => {
    const w = input.weeks - 1 - k;
    // The estimate as it stood the day after this week ended.
    const asOf = addDays(input.today, -7 * w);
    const weekEnd = addDays(asOf, -1);
    const days = Array.from({ length: 7 }, (_, i) =>
      addDays(weekEnd, -i),
    ).filter((d) => complete.has(d));
    const intake = days.length
      ? Math.round(
          days.reduce(
            (s, d) =>
              s +
              input.foodByDay[d].reduce(
                (t, e) => t + e.calories * e.servings,
                0,
              ),
            0,
          ) / days.length,
        )
      : null;
    const est = estimateBurn({ ...input, today: asOf });
    return {
      weekEnd,
      burn: est.status === EnergyStatus.Ready ? est.kcal : null,
      intake,
    };
  });
}
