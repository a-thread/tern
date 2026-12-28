import {
  Milestones,
  milestonesFor,
  type Milestone,
} from '../../domain/waypoints/models/milestone';
import {
  pointsFor,
  WaypointSource,
  type LedgerEvent,
} from '../../domain/waypoints/models/waypoint';
import { t } from '@shared/i18n/i18n';
import { listText } from '@shared/i18n/listText';
import { Meal } from '../../domain/food/models/foodEntry';
import { mealWord } from '../../domain/food/models/meals';

/** One line of "today" on the waypoints card: what was earned, and for how much. */
export type EarnedLine = { label: string; points: number };

class SummaryLabels {
  static readonly LABELS: Partial<Record<WaypointSource, string>> = {
    // Steps or movement minutes: either makes a goal day.
    [WaypointSource.Steps]: t('journey.waypointSummary.goalDay'),
    [WaypointSource.Meals]: t('journey.waypointSummary.allMealsLogged'),
    [WaypointSource.Water]: t('journey.waypointSummary.waterGoal'),
    [WaypointSource.Movement]: t('journey.waypointSummary.movement'),
    [WaypointSource.Mood]: t('journey.waypointSummary.checkInLine'),
    [WaypointSource.Medication]: t('journey.waypointSummary.medication'),
    [WaypointSource.Weight]: t('journey.waypointSummary.weighIn'),
    [WaypointSource.Rest]: t('journey.waypointSummary.restDay'),
    [WaypointSource.Streak]: t('journey.waypointSummary.streakBonus'),
    [WaypointSource.Arrival]: t('journey.waypointSummary.arrivedTogether'),
  };
  // `name` is the stored meal (`Tracking.skippedMeals` holds those); `mealWord` says it.
  static readonly MEALS: { source: WaypointSource; name: Meal }[] = [
    { source: WaypointSource.Breakfast, name: Meal.Breakfast },
    { source: WaypointSource.Lunch, name: Meal.Lunch },
    { source: WaypointSource.Dinner, name: Meal.Dinner },
  ];
}

/** "breakfast", "breakfast and lunch", "breakfast, lunch and dinner" — capitalised. */
function listOf(names: string[]): string {
  const text =
    names.length <= 2
      ? listText(names, 'and')
      : t('journey.waypointSummary.and', {
          names: names.slice(0, -1).join(', '),
          last: names[names.length - 1],
        });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Goal day first, meals on one line, then a steady order. */
export function earnedOn(
  events: LedgerEvent[],
  day: string,
): { lines: EarnedLine[]; total: number } {
  const todays = events.filter((e) => e.day === day);
  const pointsOf = (source: WaypointSource) =>
    todays
      .filter((e) => e.source === source)
      .reduce((sum, e) => sum + e.points, 0);
  const has = (source: WaypointSource) =>
    todays.some((e) => e.source === source);

  const lines: EarnedLine[] = [];
  if (has(WaypointSource.Steps))
    lines.push({
      label: SummaryLabels.LABELS[WaypointSource.Steps]!,
      points: pointsOf(WaypointSource.Steps),
    });
  const meals = SummaryLabels.MEALS.filter((m) => has(m.source));
  if (meals.length) {
    lines.push({
      label: listOf(meals.map((m) => mealWord(m.name))),
      points: meals.reduce((sum, m) => sum + pointsOf(m.source), 0),
    });
  }
  for (const source of [
    WaypointSource.Meals,
    WaypointSource.Water,
    WaypointSource.Movement,
    WaypointSource.Mood,
    WaypointSource.Medication,
    WaypointSource.Weight,
    WaypointSource.Rest,
    WaypointSource.Streak,
    WaypointSource.Arrival,
  ]) {
    if (has(source))
      lines.push({
        label: SummaryLabels.LABELS[source]!,
        points: pointsOf(source),
      });
  }
  return { lines, total: todays.reduce((sum, e) => sum + e.points, 0) };
}

/** Which optional features are on, so "still open" only suggests what can actually be done. */
export type Tracking = {
  /** A goal day can be reached: steps are read, or movement is tracked. */
  goal: boolean;
  food: boolean;
  mood: boolean;
  water: boolean;
  movement: boolean;
  /** Meals marked "nothing today": covered, so not suggested (they don't pay their own 5). */
  skippedMeals?: readonly string[];
};

/** Never a weigh-in, rest day or medication: Tern doesn't nudge onto the scale or into resting. */
export function stillOpen(
  events: LedgerEvent[],
  day: string,
  tracking: Tracking,
  max = 2,
): EarnedLine[] {
  const done = new Set(
    events.filter((e) => e.day === day).map((e) => e.source),
  );
  const open: EarnedLine[] = [];
  const meal =
    tracking.food &&
    SummaryLabels.MEALS.find(
      (m) => !done.has(m.source) && !tracking.skippedMeals?.includes(m.name),
    );
  if (meal)
    open.push({
      label: t('journey.waypointSummary.log', { name: mealWord(meal.name) }),
      points: pointsFor(meal.source),
    });
  if (tracking.mood && !done.has(WaypointSource.Mood)) {
    open.push({
      label: t('journey.waypointSummary.checkIn'),
      points: pointsFor(WaypointSource.Mood),
    });
  }
  if (tracking.water && !done.has(WaypointSource.Water)) {
    open.push({
      label: t('journey.waypointSummary.waterGoal'),
      points: pointsFor(WaypointSource.Water),
    });
  }
  if (tracking.goal && !done.has(WaypointSource.Steps))
    open.push({
      label: t('journey.waypointSummary.dailyGoal'),
      points: pointsFor(WaypointSource.Steps),
    });
  if (tracking.movement && !done.has(WaypointSource.Movement)) {
    open.push({
      label: t('journey.waypointSummary.logMovement'),
      points: pointsFor(WaypointSource.Movement),
    });
  }
  return open.slice(0, max);
}

/** The stretch of the route the bird is on: the stop behind it, and the next one ahead. */
export type Leg = {
  /** The stop just passed ("Greenland" at the start of a migration). */
  fromName: string;
  /** The running total at that stop (where the bar starts). */
  from: number;
  next: Milestone;
};

/** The leg `total` is on. */
export function legFor(total: number, events: LedgerEvent[]): Leg {
  const stops = milestonesFor(total, events);
  const next = stops[stops.length - 1];
  const prev = stops.length > 1 ? stops[stops.length - 2] : null;
  const lapStart = (next.lap - 1) * Milestones.MIGRATION_LENGTH;
  // At a migration's first stop, the leg starts at the colony.
  const fromSameLap = prev && prev.waypoints > lapStart ? prev : null;
  return {
    fromName: fromSameLap
      ? fromSameLap.name
      : t('journey.waypointSummary.greenland'),
    from: fromSameLap ? fromSameLap.waypoints : lapStart,
    next,
  };
}

/** How far through a leg `total` is, 0 to 1. */
export function legProgress(leg: Leg, total: number): number {
  const span = leg.next.waypoints - leg.from;
  return span > 0 ? Math.min(Math.max((total - leg.from) / span, 0), 1) : 0;
}

/** Where a stop sits along one migration, 0 (the colony) to 1 (home again). */
export function routeFraction(stopTotal: number): number {
  const within = stopTotal % Milestones.MIGRATION_LENGTH;
  // The last stop of a migration is the whole way round, not back to the start.
  return within === 0 && stopTotal > 0
    ? 1
    : within / Milestones.MIGRATION_LENGTH;
}
