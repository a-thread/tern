/** The things Today keeps track of, one hook each. */
export enum TrackerId {
  Sleep = 'sleep',
  Meals = 'meals',
  Weight = 'weight',
  Water = 'water',
  CheckIn = 'checkIn',
  Medication = 'medication',
  Movement = 'movement',
  Goal = 'goal',
}

/** Where each tracker's rows sit, in both lists; gaps leave room for new trackers. */
export class TrackerOrder {
  /** First: the night ends the morning, before anything else is logged. */
  static readonly SLEEP = 5;
  static readonly MEALS = 10;
  static readonly WEIGHT = 20;
  static readonly WATER = 30;
  static readonly CHECK_IN = 40;
  static readonly MEDICATION = 50;
  static readonly MOVEMENT = 60;
  static readonly GOAL = 70;
}

/** What reminders and ordering need from a tracker's item; the rows themselves are UI (`hooks/todayItem`). */
export type TrackerStatus = {
  id: TrackerId;
  /** What within the tracker it is about (a medication id, a meal); reminders tell them apart. */
  subject?: string;
  order: number;
  /** Counts as done for today's reminders; may differ from showing a done row (one meal logged isn't all). */
  doneForReminders: boolean;
};

/** Stable: items of one tracker keep the order their hook gave them. */
export function sortByOrder<T extends { order: number }>(
  items: readonly T[],
): T[] {
  return [...items].sort((a, b) => a.order - b.order);
}
