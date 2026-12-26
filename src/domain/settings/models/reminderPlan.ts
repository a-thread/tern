import { type Trial, TrialUnit } from '../../subscription/models/subscription';
import { type Medication } from './medication';
import { Frequency } from '@shared/models/frequency';
import {
  DINNER_MESSAGES,
  EAT_EVENING_MESSAGES,
  EAT_MIDDAY_MESSAGES,
  LUNCH_MESSAGES,
  type ReminderText,
} from './mealMessages';
import { t } from '@shared/i18n/i18n';
import { clockTime } from '@shared/utils/date';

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

/** Pending notification limits. iOS keeps only the 64 soonest. */
export class NotificationLimits {
  static readonly IOS_PENDING = 64;
  /** Reserved for separately scheduled streak alerts. */
  static readonly STREAK_RESERVE = 4;
  /** And for the trial-ending reminder, which may be weeks out. */
  static readonly TRIAL_RESERVE = 1;
  /** Triggers needed to silence a repeating reminder for a rest day. */
  static readonly REST_DAY_TRIGGERS = 7;
}

/** The one reminder before a free trial turns into a paid plan. */
export class TrialReminder {
  static readonly ID = 'tern-trial';
  static readonly DAYS_BEFORE = 3;
}

/** Whether a trial is long enough to be warned about before it ends. */
export const trialGetsReminder = ({ count, unit }: Trial) =>
  unit !== TrialUnit.Day || count > TrialReminder.DAYS_BEFORE;

/** When to remind about a trial ending; null once that moment has passed. */
export function trialReminderAt(trialEndsAt: string, now: Date): Date | null {
  const at = new Date(trialEndsAt);
  at.setDate(at.getDate() - TrialReminder.DAYS_BEFORE);
  return at > now ? at : null;
}

/** Items completed today; related reminders stay quiet until tomorrow. */
export type DoneToday = {
  /** Rest or unwell day; medication reminders still fire. */
  rest: boolean;
  /** Days after today already marked unwell, as day keys; medication reminders still fire. */
  quietAhead: readonly string[];
  /** Core meals logged or marked "nothing today". */
  meals: boolean;
  /** Lunch logged, or marked "nothing today": the midday reminder is about it. */
  lunch: boolean;
  /** Dinner logged, or marked "nothing today": the evening reminder is about it. */
  dinner: boolean;
  /** Weighed in, or the weigh-in skipped. */
  weighIn: boolean;
  /** The water goal is reached. */
  water: boolean;
  /** Today's check-in is done. */
  mood: boolean;
  /** Ids of the medications taken today. */
  medications: readonly string[];
};

export const NOTHING_DONE: DoneToday = {
  rest: false,
  quietAhead: [],
  meals: false,
  lunch: false,
  dinner: false,
  weighIn: false,
  water: false,
  mood: false,
  medications: [],
};

/** Whether `r` should stay quiet today. */
export function isQuietToday(
  r: Pick<PlannedReminder, 'id' | 'key'>,
  done: DoneToday,
): boolean {
  // Each medication reminder represents a dose, so only taking it quiets it.
  if (r.key === 'medication') {
    return done.medications.some((id) => medicationReminderId(id) === r.id);
  }
  if (done.rest) return true;
  switch (r.key) {
    case ReminderKey.Meals:
      // Each meal reminder is about one meal, so that meal being done quiets it too.
      return (
        done.meals ||
        (r.id === Reminders.MIDDAY_MEALS_ID && done.lunch) ||
        (r.id === Reminders.EVENING_MEALS_ID && done.dinner)
      );
    case ReminderKey.WeighIn:
      return done.weighIn;
    case ReminderKey.Water:
      return done.water;
    case ReminderKey.Mood:
      return done.mood;
    default:
      return false;
  }
}

/** Maximum rotation schedule length within the notification limit and streak reserve. */
export function rotationDays(
  plan: readonly PlannedReminder[],
  limit: number,
  maxDays: number,
  quiet?: (r: PlannedReminder) => boolean,
): number {
  const rotating = plan.filter((r) => r.variants).length;
  if (rotating === 0) return maxDays;
  const fixed = plan
    .filter((r) => !r.variants)
    .reduce(
      (n, r) => n + (quiet?.(r) ? NotificationLimits.REST_DAY_TRIGGERS : 1),
      0,
    );
  const budget =
    limit -
    NotificationLimits.STREAK_RESERVE -
    NotificationLimits.TRIAL_RESERVE -
    fixed;
  return Math.max(1, Math.min(maxDays, Math.floor(budget / rotating)));
}

export const medicationReminderId = (medicationId: string) =>
  `${Reminders.MEDICATION_ID_PREFIX}-${medicationId}`;

const at = (minutes: number) => ({
  hour: Math.floor(minutes / 60),
  minute: minutes % 60,
});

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

/** Every reminder switched off, keeping the times chosen for each. */
export function remindersOff(c: ReminderConfig): ReminderConfig {
  return {
    mealLog: { ...c.mealLog, on: false },
    eat: { ...c.eat, on: false },
    weighIn: { ...c.weighIn, on: false },
    water: { ...c.water, on: false },
    mood: { ...c.mood, on: false },
    streak: { ...c.streak, on: false },
  };
}

/** Each kind of reminder, and whether it will actually fire. */
export type RemindersOn = {
  meals: boolean;
  /** Reminders to eat, while food isn't tracked. */
  eat: boolean;
  weighIn: boolean;
  water: boolean;
  mood: boolean;
  streak: boolean;
  medication: boolean;
};

/** On and for something tracked; streak alerts also need readable steps. */
export function remindersOn(
  c: ReminderConfig,
  {
    medications = [],
    trackWater = false,
    trackMood = false,
    trackWeight = true,
    trackFood = true,
    readSteps = true,
  }: PlanExtras & { readSteps?: boolean } = {},
): RemindersOn {
  return {
    meals: trackFood && c.mealLog.on,
    eat: !trackFood && c.eat.on,
    weighIn: trackWeight && c.weighIn.on,
    water: trackWater && c.water.on,
    mood: trackMood && c.mood.on,
    streak: readSteps && c.streak.on,
    medication: medications.some((m) => m.remind),
  };
}

export const waterReminderId = (index: number) =>
  `${Reminders.WATER_ID_PREFIX}-${index}`;

/** Water reminder times in minutes, from start through end. */
export function waterTimes(w: ReminderConfig['water']): number[] {
  const step = Math.max(1, Math.round(w.everyHours)) * 60;
  const times: number[] = [];
  for (let t = w.start; t <= w.end && times.length < 12; t += step)
    times.push(t);
  return times;
}

/** Build reminders for this configuration. */
export function planReminders(
  c: ReminderConfig,
  {
    weighInFrequency = Reminders.DEFAULT_WEIGH_IN_FREQUENCY,
    medications = [],
    trackWater = false,
    trackMood = false,
    trackWeight = true,
    trackFood = true,
  }: PlanExtras = {},
): PlannedReminder[] {
  const plan: PlannedReminder[] = [];
  if (trackFood && c.mealLog.on) {
    plan.push(
      {
        id: Reminders.MIDDAY_MEALS_ID,
        key: ReminderKey.Meals,
        title: LUNCH_MESSAGES[0].title,
        body: LUNCH_MESSAGES[0].body,
        variants: LUNCH_MESSAGES,
        ...at(c.mealLog.midday),
      },
      {
        id: Reminders.EVENING_MEALS_ID,
        key: ReminderKey.Meals,
        title: DINNER_MESSAGES[0].title,
        body: DINNER_MESSAGES[0].body,
        variants: DINNER_MESSAGES,
        ...at(c.mealLog.evening),
      },
    );
  }
  if (!trackFood && c.eat.on) {
    plan.push(
      {
        id: Reminders.MIDDAY_EAT_ID,
        key: ReminderKey.Eat,
        title: EAT_MIDDAY_MESSAGES[0].title,
        body: EAT_MIDDAY_MESSAGES[0].body,
        variants: EAT_MIDDAY_MESSAGES,
        ...at(c.eat.midday),
      },
      {
        id: Reminders.EVENING_EAT_ID,
        key: ReminderKey.Eat,
        title: EAT_EVENING_MESSAGES[0].title,
        body: EAT_EVENING_MESSAGES[0].body,
        variants: EAT_EVENING_MESSAGES,
        ...at(c.eat.evening),
      },
    );
  }
  if (trackWeight && c.weighIn.on) {
    const daily = weighInFrequency === Frequency.Daily;
    plan.push({
      id: Reminders.WEIGH_IN_ID,
      key: ReminderKey.WeighIn,
      title: daily
        ? t('domain.reminderPlan.dailyWeighIn')
        : t('domain.reminderPlan.weeklyWeighIn'),
      body: daily
        ? t('domain.reminderPlan.todaysWeighInWhenever')
        : t('domain.reminderPlan.thisWeeksWeighIn'),
      ...(daily ? {} : { weekday: c.weighIn.weekday }),
      ...at(c.weighIn.at),
    });
  }
  if (trackWater && c.water.on) {
    waterTimes(c.water).forEach((minutes, i) => {
      plan.push({
        id: waterReminderId(i),
        key: ReminderKey.Water,
        title: t('domain.reminderPlan.water'),
        body: t('domain.reminderPlan.aGlassOfWater'),
        ...at(minutes),
      });
    });
  }
  if (trackMood && c.mood.on) {
    plan.push({
      id: Reminders.MOOD_ID,
      key: ReminderKey.Mood,
      title: t('domain.reminderPlan.moodCheckIn'),
      body: t('domain.reminderPlan.howAreYouFeeling'),
      ...at(c.mood.at),
    });
  }
  for (const m of medications) {
    if (!m.remind) continue;
    plan.push({
      id: medicationReminderId(m.id),
      key: 'medication',
      title: t('domain.reminderPlan.medication'),
      body: t('domain.reminderPlan.timeForWheneverYoure', { name: m.name }),
      ...(m.frequency === Frequency.Weekly ? { weekday: m.weekday } : {}),
      ...at(m.at),
    });
  }
  return plan;
}

/** Shift a time by `deltaMinutes`, wrapping at midnight. */
export function stepMinutes(minutes: number, deltaMinutes: number): number {
  return (((minutes + deltaMinutes) % 1440) + 1440) % 1440;
}

/** Shift a weekday (1–7), wrapping around the week. */
export function stepWeekday(weekday: number, delta: number): number {
  return ((((weekday - 1 + delta) % 7) + 7) % 7) + 1;
}

/** "12:30 pm" */
export const formatMinutes = clockTime;

const WEEKDAYS_PLURAL = [
  t('domain.reminderPlan.sundays'),
  t('domain.reminderPlan.mondays'),
  t('domain.reminderPlan.tuesdays'),
  t('domain.reminderPlan.wednesdays'),
  t('domain.reminderPlan.thursdays'),
  t('domain.reminderPlan.fridays'),
  t('domain.reminderPlan.saturdays'),
];
export const weekdayPlural = (weekday: number) => WEEKDAYS_PLURAL[weekday - 1];

/** Format reminder schedules for Settings. */
export function describeReminders(
  c: ReminderConfig,
  weighInFrequency: Frequency = Reminders.DEFAULT_WEIGH_IN_FREQUENCY,
): Record<ReminderKey, string> {
  return {
    meals: t('domain.reminderPlan.and', {
      minutes: formatMinutes(c.mealLog.midday),
      minutes2: formatMinutes(c.mealLog.evening),
    }),
    eat: t('domain.reminderPlan.and', {
      minutes: formatMinutes(c.eat.midday),
      minutes2: formatMinutes(c.eat.evening),
    }),
    weighIn:
      weighInFrequency === Frequency.Daily
        ? t('domain.reminderPlan.everyDay', {
            minutes: formatMinutes(c.weighIn.at),
          })
        : `${weekdayPlural(c.weighIn.weekday)}, ${formatMinutes(c.weighIn.at)}`,
    mood: t('domain.reminderPlan.everyDay', {
      minutes: formatMinutes(c.mood.at),
    }),
    streak: t('domain.reminderPlan.anEveningNudgeIf'),
    water: t('domain.reminderPlan.everyHoursTo', {
      count: c.water.everyHours,
      minutes: formatMinutes(c.water.start),
      minutes2: formatMinutes(c.water.end),
    }),
  };
}

/** Merge saved settings with defaults, supporting legacy keys. */
export function mergeReminders(saved: unknown): ReminderConfig {
  const s = (saved ?? {}) as {
    mealLog?: Partial<ReminderConfig['mealLog']>;
    eat?: Partial<ReminderConfig['eat']>;
    weighIn?: Partial<ReminderConfig['weighIn']>;
    weeklyWeighIn?: Partial<ReminderConfig['weighIn']>;
    water?: Partial<ReminderConfig['water']>;
    mood?: Partial<ReminderConfig['mood']>;
    streak?: Partial<ReminderConfig['streak']>;
  };
  const weigh = s.weighIn ?? s.weeklyWeighIn;
  const num = (v: unknown, fallback: number) =>
    typeof v === 'number' && Number.isFinite(v) ? v : fallback;
  const bool = (v: unknown, fallback: boolean) =>
    typeof v === 'boolean' ? v : fallback;
  const d = Reminders.DEFAULTS;
  return {
    mealLog: {
      on: bool(s.mealLog?.on, d.mealLog.on),
      midday: num(s.mealLog?.midday, d.mealLog.midday),
      evening: num(s.mealLog?.evening, d.mealLog.evening),
    },
    eat: {
      on: bool(s.eat?.on, d.eat.on),
      midday: num(s.eat?.midday, d.eat.midday),
      evening: num(s.eat?.evening, d.eat.evening),
    },
    weighIn: {
      on: bool(weigh?.on, d.weighIn.on),
      weekday: num(weigh?.weekday, d.weighIn.weekday),
      at: num(weigh?.at, d.weighIn.at),
    },
    water: {
      on: bool(s.water?.on, d.water.on),
      start: num(s.water?.start, d.water.start),
      end: num(s.water?.end, d.water.end),
      everyHours: Math.min(
        Math.max(
          Math.round(num(s.water?.everyHours, d.water.everyHours)),
          Reminders.WATER_EVERY_HOURS.min,
        ),
        Reminders.WATER_EVERY_HOURS.max,
      ),
    },
    mood: {
      on: bool(s.mood?.on, d.mood.on),
      at: num(s.mood?.at, d.mood.at),
    },
    streak: { on: bool(s.streak?.on, d.streak.on) },
  };
}

/** Upcoming reminder times, optionally skipping today; weekly reminders use their weekday. */
export function upcomingDates(
  r: Pick<PlannedReminder, 'hour' | 'minute' | 'weekday'>,
  now: Date,
  days: number,
  skipToday = false,
): Date[] {
  const out: Date[] = [];
  for (let i = skipToday ? 1 : 0; i < days; i++) {
    const date = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + i,
      r.hour,
      r.minute,
    );
    if (date <= now) continue;
    // Match settings: 1 = Sunday through 7 = Saturday.
    if (r.weekday && date.getDay() + 1 !== r.weekday) continue;
    out.push(date);
  }
  return out;
}

/** The reminder's time on a day key. */
export function reminderTimeOn(
  r: Pick<PlannedReminder, 'hour' | 'minute'>,
  day: string,
): Date {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d, r.hour, r.minute);
}

/** Replacement trigger used to silence a reminder on a rest day. */
export type RestTrigger =
  { id: string; weekday: number } | { id: string; date: Date };

/**
 * Replacement triggers that silence a repeating reminder for the rest of today (`today`) and on
 * days to come (`ahead`, day keys), each dated a week out. Empty when none of those days has
 * the reminder due.
 */
export function restDayTriggers(
  r: Pick<PlannedReminder, 'id' | 'hour' | 'minute' | 'weekday'>,
  now: Date,
  {
    today = true,
    ahead = [],
  }: { today?: boolean; ahead?: readonly string[] } = {},
): RestTrigger[] {
  const silenced = [
    ...(today ? upcomingDates(r, now, 1) : []),
    ...ahead
      .map((day) => reminderTimeOn(r, day))
      .filter((d) => d > now && (!r.weekday || d.getDay() + 1 === r.weekday)),
  ];
  if (!silenced.length) return [];
  const out: RestTrigger[] = silenced.map((d) => ({
    id: `${r.id}-rest-${d.getDay() + 1}`,
    date: new Date(
      d.getFullYear(),
      d.getMonth(),
      d.getDate() + 7,
      r.hour,
      r.minute,
    ),
  }));
  if (!r.weekday) {
    const off = new Set(silenced.map((d) => d.getDay() + 1));
    for (let weekday = 1; weekday <= 7; weekday++) {
      if (!off.has(weekday))
        out.push({ id: `${r.id}-rest-${weekday}`, weekday });
    }
  }
  return out;
}
