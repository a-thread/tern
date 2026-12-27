import { isQuietToday, NOTHING_DONE, restDayTriggers } from './reminderQuiet';
import { medicationReminderId, Reminders, ReminderKey } from './reminder';

describe('restDayTriggers', () => {
  // Saturday 10 October 2026, 10:00 (weekday 7).
  const now = new Date(2026, 9, 10, 10, 0);

  it("keeps a weekly repeat for six weekdays and dates today's a week out", () => {
    const t = restDayTriggers({ id: 'x', hour: 12, minute: 30 }, now);
    expect(t).toHaveLength(7);
    const dated = t.filter((x) => 'date' in x);
    expect(dated).toHaveLength(1);
    expect((dated[0] as { date: Date }).date).toEqual(
      new Date(2026, 9, 17, 12, 30),
    );
    const weekdays = t
      .filter((x) => 'weekday' in x)
      .map((x) => (x as { weekday: number }).weekday);
    expect(weekdays.sort()).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("is empty once today's time has passed, or a weekly reminder is not due today", () => {
    expect(restDayTriggers({ id: 'x', hour: 8, minute: 0 }, now)).toEqual([]);
    expect(
      restDayTriggers({ id: 'x', hour: 12, minute: 0, weekday: 1 }, now),
    ).toEqual([]);
  });

  it("is just next week's date for a weekly reminder due today", () => {
    const t = restDayTriggers(
      { id: 'x', hour: 18, minute: 0, weekday: 7 },
      now,
    );
    expect(t).toEqual([{ id: 'x-rest-7', date: new Date(2026, 9, 17, 18, 0) }]);
  });
});

describe('restDayTriggers for days to come', () => {
  // Saturday 10 October 2026, 10:00 (weekday 7).
  const now = new Date(2026, 9, 10, 10, 0);
  const daily = { id: 'x', hour: 12, minute: 30 };

  it('silences a coming day: a date a week on, and weekly repeats for the rest', () => {
    const t = restDayTriggers(daily, now, {
      today: false,
      ahead: ['2026-10-12'], // a Monday
    });
    expect(t).toHaveLength(7);
    expect(t.filter((x) => 'date' in x)).toEqual([
      { id: 'x-rest-2', date: new Date(2026, 9, 19, 12, 30) },
    ]);
    const weekdays = t
      .filter((x) => 'weekday' in x)
      .map((x) => (x as { weekday: number }).weekday);
    expect(weekdays.sort()).toEqual([1, 3, 4, 5, 6, 7]);
  });

  it('silences today and a coming day together', () => {
    const t = restDayTriggers(daily, now, { ahead: ['2026-10-11'] });
    expect(t.filter((x) => 'date' in x)).toHaveLength(2);
    expect(t.filter((x) => 'weekday' in x)).toHaveLength(5);
  });

  it('leaves a weekly reminder alone unless its weekday is silenced', () => {
    const weekly = { ...daily, weekday: 2 };
    expect(
      restDayTriggers(weekly, now, { today: false, ahead: ['2026-10-13'] }),
    ).toEqual([]);
    expect(
      restDayTriggers(weekly, now, { today: false, ahead: ['2026-10-12'] }),
    ).toEqual([{ id: 'x-rest-2', date: new Date(2026, 9, 19, 12, 30) }]);
  });

  it('ignores days that are already past', () => {
    expect(
      restDayTriggers(daily, now, { today: false, ahead: ['2026-10-09'] }),
    ).toEqual([]);
  });
});

describe('isQuietToday', () => {
  const meals = { id: 'tern-meals-midday', key: ReminderKey.Meals };
  const weighIn = { id: 'tern-weigh-in', key: ReminderKey.WeighIn };
  const water = { id: 'tern-water-0', key: ReminderKey.Water };
  const mood = { id: 'tern-mood', key: ReminderKey.Mood };
  const dose = (id: string) => ({
    id: medicationReminderId(id),
    key: 'medication' as const,
  });

  it('is never quiet when nothing is done', () => {
    for (const r of [meals, weighIn, water, mood, dose('a')]) {
      expect(isQuietToday(r, NOTHING_DONE)).toBe(false);
    }
  });

  it('quietens a meal reminder once its own meal is done, without waiting for the rest', () => {
    const lunch = { id: 'tern-meals-midday', key: ReminderKey.Meals };
    const dinner = { id: 'tern-meals-evening', key: ReminderKey.Meals };
    const lunchDone = { ...NOTHING_DONE, lunch: true };
    expect(isQuietToday(lunch, lunchDone)).toBe(true);
    expect(isQuietToday(dinner, lunchDone)).toBe(false);
    expect(isQuietToday(dinner, { ...NOTHING_DONE, dinner: true })).toBe(true);
  });

  it('quietens each reminder only for its own goal', () => {
    expect(isQuietToday(meals, { ...NOTHING_DONE, meals: true })).toBe(true);
    expect(isQuietToday(weighIn, { ...NOTHING_DONE, meals: true })).toBe(false);
    expect(isQuietToday(weighIn, { ...NOTHING_DONE, weighIn: true })).toBe(
      true,
    );
    expect(isQuietToday(water, { ...NOTHING_DONE, water: true })).toBe(true);
    expect(isQuietToday(mood, { ...NOTHING_DONE, mood: true })).toBe(true);
    expect(isQuietToday(mood, { ...NOTHING_DONE, water: true })).toBe(false);
  });

  it('quietens a dose only when that medication was taken', () => {
    const done = { ...NOTHING_DONE, medications: ['a'] };
    expect(isQuietToday(dose('a'), done)).toBe(true);
    expect(isQuietToday(dose('b'), done)).toBe(false);
  });

  it('quietens everything but medication on a rest day', () => {
    const rest = { ...NOTHING_DONE, rest: true };
    const eat = { id: Reminders.EVENING_EAT_ID, key: ReminderKey.Eat };
    for (const r of [meals, eat, weighIn, water, mood])
      expect(isQuietToday(r, rest)).toBe(true);
    expect(isQuietToday(dose('a'), rest)).toBe(false);
    // Nothing is logged, so only a rest day quiets a reminder to eat.
    expect(isQuietToday(eat, { ...NOTHING_DONE, meals: true })).toBe(false);
  });
});
