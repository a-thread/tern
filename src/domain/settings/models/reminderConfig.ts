import { type ReminderConfig, Reminders, type PlanExtras } from './reminder';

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
