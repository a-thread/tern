import { t } from '@shared/i18n/i18n';

/** Which waypoint rule an award came from (matches `waypointRules` ids). */
export enum WaypointSource {
  Steps = 'steps',
  Meals = 'meals',
  Rest = 'rest',
  Water = 'water',
  Mood = 'mood',
  Weight = 'weight',
  Medication = 'medication',
  // One each, for logging that meal: the "all meals" award above is the bonus on top.
  Breakfast = 'breakfast',
  Lunch = 'lunch',
  Dinner = 'dinner',
  /** A one-time bonus at a streak milestone; the only source whose points vary (see `StreakBonuses`). */
  Streak = 'streak',
  /** Logging any movement in a day: a walk, a swim, a class. */
  Movement = 'movement',
  /**
   * The shared bird of your ternary reaching a stop, at most once a week. The one source not
   * earned by anything done that day, so it never counts as showing up.
   */
  Arrival = 'arrival',
}

/** One award in the ledger. */
export type LedgerEvent = {
  source: WaypointSource;
  day: string;
  points: number;
};

/** Distinct days that earned at least one waypoint. */
export function daysWithWaypoints(events: readonly LedgerEvent[]): number {
  // A ternary's arrival isn't earned by anything done that day, so a day with only that
  // isn't a day you showed up.
  return new Set(
    events.filter((e) => e.source !== WaypointSource.Arrival).map((e) => e.day),
  ).size;
}

/** What earns waypoints. */
export class WaypointRules {
  /** Behavior only (docs/design.md). The streak's `points` is the first milestone's bonus. */
  static readonly ALL: { id: WaypointSource; label: string; points: number }[] =
    [
      {
        id: WaypointSource.Steps,
        // Steps or movement minutes: either makes a goal day.
        label: t('domain.waypoint.reachingYourDailyGoal'),
        points: 40,
      },
      {
        id: WaypointSource.Meals,
        label: t('domain.waypoint.loggingAllMeals'),
        points: 15,
      },
      {
        id: WaypointSource.Breakfast,
        label: t('domain.waypoint.loggingBreakfast'),
        points: 5,
      },
      {
        id: WaypointSource.Lunch,
        label: t('domain.waypoint.loggingLunch'),
        points: 5,
      },
      {
        id: WaypointSource.Dinner,
        label: t('domain.waypoint.loggingDinner'),
        points: 5,
      },
      {
        id: WaypointSource.Rest,
        label: t('domain.waypoint.takingARestDay'),
        points: 10,
      },
      {
        id: WaypointSource.Water,
        label: t('domain.waypoint.reachingYourWaterGoal'),
        points: 10,
      },
      {
        id: WaypointSource.Movement,
        label: t('domain.waypoint.loggingMovement'),
        points: 10,
      },
      {
        id: WaypointSource.Mood,
        label: t('domain.waypoint.checkingInOnMood'),
        points: 10,
      },
      {
        id: WaypointSource.Medication,
        label: t('domain.waypoint.takingAllYourMedication'),
        points: 10,
      },
      {
        id: WaypointSource.Weight,
        label: t('domain.waypoint.loggingAWeighIn'),
        points: 5,
      },
      {
        id: WaypointSource.Streak,
        label: t('domain.waypoint.reachingAStreakMilestone'),
        points: 25,
      },
      {
        id: WaypointSource.Arrival,
        label: t('domain.waypoint.arrivingAtAStop'),
        points: 25,
      },
    ];

  /** The three meals read as one line in lists: "Logging each meal". */
  static readonly PER_MEAL = [
    WaypointSource.Breakfast,
    WaypointSource.Lunch,
    WaypointSource.Dinner,
  ];
}

/** The rules as a list for people to read, with the three meals folded into one line. */
export const listedRules = () =>
  WaypointRules.ALL.filter(
    (r) => r.id !== WaypointSource.Lunch && r.id !== WaypointSource.Dinner,
  ).map((r) =>
    r.id === WaypointSource.Breakfast
      ? { ...r, label: t('domain.waypoint.loggingEachMeal') }
      : r,
  );

/** Bonus waypoints for a streak reaching these lengths, in days. */
export class StreakBonuses {
  static readonly MILESTONES: { days: number; points: number }[] = [
    { days: 7, points: 25 },
    { days: 14, points: 40 },
    { days: 30, points: 75 },
    { days: 60, points: 100 },
    { days: 100, points: 150 },
    { days: 200, points: 250 },
    { days: 365, points: 500 },
  ];
}

/** The bonus for a streak of exactly this many days; 0 when it isn't a milestone. */
export const streakBonus = (days: number): number =>
  StreakBonuses.MILESTONES.find((m) => m.days === days)?.points ?? 0;

/** What a rule pays out; 0 for a source that has no rule. */
export const pointsFor = (source: WaypointSource): number =>
  WaypointRules.ALL.find((r) => r.id === source)?.points ?? 0;

/** How a rule is named in its celebration; empty for a source that has no rule. */
export const labelFor = (source: WaypointSource): string =>
  WaypointRules.ALL.find((r) => r.id === source)?.label ?? '';
