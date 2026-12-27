import { mergeReminders } from './reminderConfig';
import { Reminders } from './reminder';

describe('mergeReminders', () => {
  it('fills in defaults for an older save that only had text times', () => {
    const merged = mergeReminders({
      mealLog: { on: false, time: '12:30 pm, 7:00 pm' },
      weeklyWeighIn: { on: true, time: 'Sundays, 8:00 am' },
    });
    expect(merged.mealLog).toEqual({
      ...Reminders.DEFAULTS.mealLog,
      on: false,
    });
    expect(merged.weighIn).toEqual(Reminders.DEFAULTS.weighIn);
  });

  it('carries over a setting saved under the old weeklyWeighIn key', () => {
    const merged = mergeReminders({
      weeklyWeighIn: { on: false, weekday: 4, at: 420 },
    });
    expect(merged.weighIn).toEqual({ on: false, weekday: 4, at: 420 });
  });

  it('prefers the new weighIn key when both are present', () => {
    const merged = mergeReminders({
      weighIn: { on: true, weekday: 2, at: 600 },
      weeklyWeighIn: { on: false, weekday: 4, at: 420 },
    });
    expect(merged.weighIn).toEqual({ on: true, weekday: 2, at: 600 });
  });

  it('keeps valid saved values and ignores junk', () => {
    const merged = mergeReminders({ mealLog: { midday: 600, evening: 'x' } });
    expect(merged.mealLog.midday).toBe(600);
    expect(merged.mealLog.evening).toBe(Reminders.DEFAULTS.mealLog.evening);
    expect(mergeReminders(null)).toEqual(Reminders.DEFAULTS);
  });
});
