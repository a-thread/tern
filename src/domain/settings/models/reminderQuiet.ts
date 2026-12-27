import {
  Reminders,
  ReminderKey,
  type PlannedReminder,
  medicationReminderId,
} from './reminder';
import { upcomingDates, reminderTimeOn } from './reminderTimes';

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
