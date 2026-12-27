import {
  rotationDays,
  NotificationLimits,
  planReminders,
} from './reminderPlan';
import {
  type PlannedReminder,
  medicationReminderId,
  waterReminderId,
  type ReminderConfig,
  Reminders,
  ReminderKey,
} from './reminder';
import { describeReminders } from './reminderDescriptions';
import { mergeReminders } from './reminderConfig';
import { waterTimes } from './reminderTimes';
import { Frequency } from '@shared/models/frequency';

const config = (
  over: Partial<{ meals: boolean; eat: boolean; weighIn: boolean }> = {},
): ReminderConfig => ({
  mealLog: { ...Reminders.DEFAULTS.mealLog, on: over.meals ?? false },
  eat: { ...Reminders.DEFAULTS.eat, on: over.eat ?? false },
  weighIn: {
    ...Reminders.DEFAULTS.weighIn,
    on: over.weighIn ?? false,
  },
  water: { ...Reminders.DEFAULTS.water, on: false },
  mood: { ...Reminders.DEFAULTS.mood, on: false },
  streak: { on: false },
});

describe('planReminders', () => {
  it('schedules nothing when everything is off', () => {
    expect(planReminders(config())).toEqual([]);
  });

  it('schedules two daily meal reminders at the configured times', () => {
    const plan = planReminders(config({ meals: true }));
    expect(plan.map((r) => [r.hour, r.minute])).toEqual([
      [12, 30],
      [19, 0],
    ]);
    expect(plan.every((r) => r.weekday === undefined)).toBe(true);
  });

  it('schedules no meal reminders while food is not tracked', () => {
    expect(
      planReminders(config({ meals: true }), { trackFood: false }),
    ).toEqual([]);
  });

  it('schedules reminders to eat only while food is not tracked', () => {
    const c = config({ meals: true, eat: true });
    c.eat.evening = 20 * 60 + 30;
    const untracked = planReminders(c, { trackFood: false });
    expect(untracked.map((r) => [r.id, r.key, r.hour, r.minute])).toEqual([
      [Reminders.MIDDAY_EAT_ID, ReminderKey.Eat, 12, 30],
      [Reminders.EVENING_EAT_ID, ReminderKey.Eat, 20, 30],
    ]);
    expect(untracked.every((r) => !/log|add/i.test(r.body))).toBe(true);
    expect(planReminders(c, { trackFood: true }).map((r) => r.key)).toEqual([
      ReminderKey.Meals,
      ReminderKey.Meals,
    ]);
  });

  it('starts with reminders to eat off, and keeps saved ones', () => {
    expect(Reminders.DEFAULTS.eat.on).toBe(false);
    expect(mergeReminders({}).eat).toEqual(Reminders.DEFAULTS.eat);
    expect(mergeReminders({ eat: { on: true, evening: 1260 } }).eat).toEqual({
      ...Reminders.DEFAULTS.eat,
      on: true,
      evening: 1260,
    });
  });

  it('follows edited times and weekday', () => {
    const c = config({ meals: true, weighIn: true });
    c.mealLog.midday = 13 * 60 + 15;
    c.weighIn.weekday = 4;
    c.weighIn.at = 7 * 60 + 45;
    const plan = planReminders(c);
    expect(plan[0]).toMatchObject({ hour: 13, minute: 15 });
    expect(plan[2]).toMatchObject({ weekday: 4, hour: 7, minute: 45 });
  });

  it('uses unique ids that are all known to the canceller', () => {
    const ids = planReminders(config({ meals: true, weighIn: true })).map(
      (r) => r.id,
    );
    expect(new Set(ids).size).toBe(ids.length);
    ids.forEach((id) => expect(Reminders.ALL_IDS).toContain(id));
  });

  it('never mentions weight loss, calories or streaks', () => {
    const text = planReminders(config({ meals: true, weighIn: true }), {
      weighInFrequency: Frequency.Daily,
    })
      .map((r) => `${r.title} ${r.body}`)
      .join(' ')
      .toLowerCase();
    expect(text).not.toMatch(/streak|calorie|lose|loss|goal|behind|miss/);
  });
});

describe('weigh-in frequency', () => {
  it('is weekly by default, on the chosen weekday', () => {
    const [r] = planReminders(config({ weighIn: true }));
    expect(r).toMatchObject({
      id: 'tern-weigh-in',
      title: 'Weekly weigh-in',
      weekday: 1,
    });
  });

  it('daily has no weekday, so it repeats every day at the same time', () => {
    const c = config({ weighIn: true });
    c.weighIn.at = 7 * 60 + 30;
    const [r] = planReminders(c, { weighInFrequency: Frequency.Daily });
    expect(r).toMatchObject({ title: 'Daily weigh-in', hour: 7, minute: 30 });
    expect(r.weekday).toBeUndefined();
  });

  it('reads as "Every day" in Settings when daily', () => {
    expect(describeReminders(Reminders.DEFAULTS, Frequency.Daily).weighIn).toBe(
      'Every day, 8:00 am',
    );
    expect(
      describeReminders(Reminders.DEFAULTS, Frequency.Weekly).weighIn,
    ).toBe('Sundays, 8:00 am');
  });
});

describe('medication reminders', () => {
  const base = { frequency: Frequency.Daily, weekday: 1 } as const;
  const meds = [
    { ...base, id: 'a', name: 'Vitamin D', at: 9 * 60, remind: true },
    { ...base, id: 'b', name: 'Iron', at: 20 * 60, remind: false },
    { ...base, id: 'c', name: 'Allergy pill', at: 21 * 60 + 15, remind: true },
  ];

  it('plans a daily reminder for each medication that has one, at its time', () => {
    const plan = planReminders(config(), { medications: meds });
    expect(plan.map((r) => [r.id, r.hour, r.minute, r.weekday])).toEqual([
      [medicationReminderId('a'), 9, 0, undefined],
      [medicationReminderId('c'), 21, 15, undefined],
    ]);
    expect(plan[0].body).toContain('Vitamin D');
  });

  it('a weekly medication is reminded on its weekday only', () => {
    const weekly = {
      ...base,
      id: 'w',
      name: 'Injection',
      at: 10 * 60,
      remind: true,
      frequency: Frequency.Weekly,
      weekday: 4,
    } as const;
    const [r] = planReminders(config(), { medications: [weekly] });
    expect(r).toMatchObject({
      id: medicationReminderId('w'),
      weekday: 4,
      hour: 10,
      minute: 0,
    });
  });

  it('plans nothing for medications without a reminder', () => {
    expect(planReminders(config(), { medications: [meds[1]] })).toEqual([]);
  });

  it('keeps every id unique next to the other reminders', () => {
    const ids = planReminders(config({ meals: true, weighIn: true }), {
      medications: meds,
    }).map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('water reminders', () => {
  const water = (
    over: Partial<ReminderConfig['water']> = {},
  ): ReminderConfig => ({
    ...config(),
    water: { on: true, start: 9 * 60, end: 19 * 60, everyHours: 2, ...over },
  });

  it('fires from the start time every N hours until the end time', () => {
    expect(waterTimes(water().water)).toEqual([540, 660, 780, 900, 1020, 1140]);
    expect(waterTimes(water({ everyHours: 4 }).water)).toEqual([
      540, 780, 1020,
    ]);
    expect(waterTimes(water({ start: 600, end: 600 }).water)).toEqual([600]);
  });

  it('plans nothing when the end is before the start', () => {
    expect(waterTimes(water({ start: 20 * 60, end: 9 * 60 }).water)).toEqual(
      [],
    );
  });

  it('is only planned while water is tracked and its reminder is on', () => {
    expect(planReminders(water())).toEqual([]);
    expect(planReminders(water({ on: false }), { trackWater: true })).toEqual(
      [],
    );
    const plan = planReminders(water(), { trackWater: true });
    expect(plan.map((r) => r.id)).toEqual(
      [0, 1, 2, 3, 4, 5].map(waterReminderId),
    );
    expect(
      plan.every((r) => r.weekday === undefined && r.key === ReminderKey.Water),
    ).toBe(true);
  });

  it('never plans more reminders than a day can sensibly hold', () => {
    expect(
      waterTimes(water({ start: 0, end: 23 * 60, everyHours: 1 }).water).length,
    ).toBeLessThanOrEqual(12);
  });

  it('is off by default and reads a saved setting back safely', () => {
    expect(Reminders.DEFAULTS.water.on).toBe(false);
    expect(
      mergeReminders({ water: { on: true, everyHours: 99, start: 'x' } }).water,
    ).toEqual({
      on: true,
      start: 9 * 60,
      end: 19 * 60,
      everyHours: 4,
    });
  });
});

describe('check-in reminder', () => {
  const mood = (
    over: Partial<ReminderConfig['mood']> = {},
  ): ReminderConfig => ({
    ...config(),
    mood: { on: true, at: 20 * 60 + 30, ...over },
  });

  it('is off by default, at 8:00 pm', () => {
    expect(Reminders.DEFAULTS.mood).toEqual({ on: false, at: 20 * 60 });
  });

  it('is only planned while mood tracking is on and its reminder is on', () => {
    expect(planReminders(mood())).toEqual([]);
    expect(planReminders(mood({ on: false }), { trackMood: true })).toEqual([]);
    const [r] = planReminders(mood(), { trackMood: true });
    expect(r).toMatchObject({
      id: 'tern-mood',
      key: 'mood',
      hour: 20,
      minute: 30,
    });
    expect(r.weekday).toBeUndefined();
    expect(Reminders.ALL_IDS).toContain(r.id);
  });

  it('is gentle: no scores, streaks or goals in the text', () => {
    const [r] = planReminders(mood(), { trackMood: true });
    expect(`${r.title} ${r.body}`.toLowerCase()).not.toMatch(
      /streak|score|goal|behind|miss|stress/,
    );
  });

  it('reads a saved setting back safely', () => {
    expect(mergeReminders({ mood: { on: true, at: 'x' } }).mood).toEqual({
      on: true,
      at: 20 * 60,
    });
    expect(mergeReminders({ mood: { at: 540 } }).mood).toEqual({
      on: false,
      at: 540,
    });
  });
});

describe('rotationDays', () => {
  const rotating = (id: string): PlannedReminder => ({
    id,
    key: ReminderKey.Meals,
    title: 't',
    body: 'b',
    hour: 12,
    minute: 0,
    variants: [{ title: 't', body: 'b' }],
  });
  const fixed = (
    id: string,
    key: PlannedReminder['key'] = ReminderKey.Water,
  ): PlannedReminder => ({
    id,
    key,
    title: 't',
    body: 'b',
    hour: 9,
    minute: 0,
  });

  it('keeps the full rotation when there is no limit', () => {
    expect(rotationDays([rotating('a'), rotating('b')], Infinity, 14)).toBe(14);
  });

  it('keeps the full rotation when it fits under the iOS limit', () => {
    const plan = [rotating('a'), rotating('b'), fixed('w1'), fixed('w2')];
    expect(rotationDays(plan, NotificationLimits.IOS_PENDING, 14)).toBe(14);
  });

  it('shortens the rotation when a lot of other reminders are scheduled', () => {
    const many = Array.from({ length: 40 }, (_, i) =>
      fixed(`med-${i}`, 'medication'),
    );
    const days = rotationDays(
      [rotating('a'), rotating('b'), ...many],
      NotificationLimits.IOS_PENDING,
      14,
    );
    expect(days).toBeLessThan(14);
    expect(
      days * 2 + 40 + NotificationLimits.STREAK_RESERVE,
    ).toBeLessThanOrEqual(NotificationLimits.IOS_PENDING);
  });

  it('counts a rest day as a week of triggers for each repeating reminder', () => {
    const plan = [
      rotating('a'),
      rotating('b'),
      ...Array.from({ length: 6 }, (_, i) => fixed(`w${i}`)),
    ];
    const normal = rotationDays(plan, NotificationLimits.IOS_PENDING, 14);
    const rest = rotationDays(
      plan,
      NotificationLimits.IOS_PENDING,
      14,
      () => true,
    );
    expect(rest).toBeLessThan(normal);
  });

  it('never goes below one day', () => {
    const many = Array.from({ length: 80 }, (_, i) =>
      fixed(`m${i}`, 'medication'),
    );
    expect(
      rotationDays(
        [rotating('a'), ...many],
        NotificationLimits.IOS_PENDING,
        14,
      ),
    ).toBe(1);
  });
});
