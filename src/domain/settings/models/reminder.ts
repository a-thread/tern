import type { Medication } from './medication';
import { Frequency } from '@shared/models/frequency';
import type { ReminderText } from './mealMessages';

/** Reminder schedule; times are minutes since midnight, weekdays 1–7 (Sunday–Saturday). */
export type ReminderConfig = {
  mealLog: { on: boolean; midday: number; evening: number };
  /** Only while food isn't tracked. */
  eat: { on: boolean; midday: number; evening: number };
  /** Used for weekly weigh-ins. */
  weighIn: { on: boolean; weekday: number; at: number };
  /** Water reminders from `start` to `end` at `everyHours` intervals. */
  water: { on: boolean; start: number; end: number; everyHours: number };
  /** Daily mood check-in. */
  mood: { on: boolean; at: number };
  /** Streak status notifications. */
  streak: { on: boolean };
};

/** Defaults and limits for reminders. */
export class Reminders {
  static readonly DEFAULT_WEIGH_IN_FREQUENCY: Frequency = Frequency.Weekly;

  static readonly DEFAULTS: ReminderConfig = {
    mealLog: { on: true, midday: 12 * 60 + 30, evening: 19 * 60 },
    eat: { on: false, midday: 12 * 60 + 30, evening: 19 * 60 },
    weighIn: { on: true, weekday: 1, at: 8 * 60 },
    water: { on: false, start: 9 * 60, end: 19 * 60, everyHours: 2 },
    mood: { on: false, at: 20 * 60 },
    streak: { on: true },
  };

  static readonly WATER_EVERY_HOURS = { min: 1, max: 4 };

  /** The two meal reminders: around lunch, and around dinner. */
  static readonly MIDDAY_MEALS_ID = 'tern-meals-midday';
  static readonly EVENING_MEALS_ID = 'tern-meals-evening';
  /** The two reminders to eat, used when food isn't tracked. */
  static readonly EAT_ID_PREFIX = 'tern-eat';
  static readonly MIDDAY_EAT_ID = 'tern-eat-midday';
  static readonly EVENING_EAT_ID = 'tern-eat-evening';
  static readonly WEIGH_IN_ID = 'tern-weigh-in';
  static readonly MOOD_ID = 'tern-mood';
  /** Water reminders are `tern-water-<n>`, one per time of day. */
  static readonly WATER_ID_PREFIX = 'tern-water';
  /** Medication reminders are `tern-med-<id>`, one per medication. */
  static readonly MEDICATION_ID_PREFIX = 'tern-med';

  /** Fixed ids; medication reminders use `tern-med-<id>`. */
  static readonly ALL_IDS = [
    Reminders.MIDDAY_MEALS_ID,
    Reminders.EVENING_MEALS_ID,
    Reminders.MIDDAY_EAT_ID,
    Reminders.EVENING_EAT_ID,
    Reminders.WEIGH_IN_ID,
    Reminders.MOOD_ID,
  ];

  static readonly STEP_MINUTES = 15;
}

export enum ReminderKey {
  Meals = 'meals',
  Eat = 'eat',
  WeighIn = 'weighIn',
  Water = 'water',
  Mood = 'mood',
  Streak = 'streak',
}

export type PlannedReminder = {
  /** Stable id used to replace reminders on re-sync. */
  id: string;
  key: ReminderKey | 'medication';
  title: string;
  body: string;
  hour: number;
  minute: number;
  /** Omitted for a daily reminder. */
  weekday?: number;
  /** Wording rotated each day. */
  variants?: readonly ReminderText[];
};

export const medicationReminderId = (medicationId: string) =>
  `${Reminders.MEDICATION_ID_PREFIX}-${medicationId}`;

export const waterReminderId = (index: number) =>
  `${Reminders.WATER_ID_PREFIX}-${index}`;

export type PlanExtras = {
  weighInFrequency?: Frequency;
  medications?: readonly Medication[];
  /** Enable water reminders only when tracking water. */
  trackWater?: boolean;
  /** Enable mood reminders only when tracking mood. */
  trackMood?: boolean;
  /** Enable weigh-in reminders only when tracking weight. */
  trackWeight?: boolean;
  /** Enable meal reminders only when tracking food. */
  trackFood?: boolean;
};
