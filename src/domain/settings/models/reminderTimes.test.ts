import {
  upcomingDates,
  formatMinutes,
  stepMinutes,
  stepWeekday,
} from './reminderTimes';
import { describeReminders } from './reminderDescriptions';
import { Reminders } from './reminder';

describe('time helpers', () => {
  it('steps and wraps around midnight', () => {
    expect(stepMinutes(23 * 60 + 45, 15)).toBe(0);
    expect(stepMinutes(0, -15)).toBe(23 * 60 + 45);
    expect(stepMinutes(750, 15)).toBe(765);
  });

  it('wraps weekdays', () => {
    expect(stepWeekday(7, 1)).toBe(1);
    expect(stepWeekday(1, -1)).toBe(7);
    expect(stepWeekday(3, 2)).toBe(5);
  });

  it('formats times and schedules', () => {
    expect(formatMinutes(0)).toBe('12:00 am');
    expect(formatMinutes(750)).toBe('12:30 pm');
    expect(formatMinutes(19 * 60 + 5)).toBe('7:05 pm');
    expect(describeReminders(Reminders.DEFAULTS)).toEqual({
      meals: '12:30 pm and 7:00 pm',
      eat: '12:30 pm and 7:00 pm',
      weighIn: 'Sundays, 8:00 am',
      water: 'Every 2 hours, 9:00 am to 7:00 pm',
      streak:
        'An evening nudge if today’s goal isn’t met yet, and a morning note when a freeze was used',
      mood: 'Every day, 8:00 pm',
    });
  });
});

describe('upcomingDates', () => {
  // Saturday 10 October 2026, 10:00. Weekdays run 1 = Sunday … 7 = Saturday.
  const now = new Date(2026, 9, 10, 10, 0);

  it('lists a daily reminder from today (if its time is still to come) for the days asked', () => {
    const dates = upcomingDates({ hour: 12, minute: 30 }, now, 3);
    expect(
      dates.map((d) => [d.getDate(), d.getHours(), d.getMinutes()]),
    ).toEqual([
      [10, 12, 30],
      [11, 12, 30],
      [12, 12, 30],
    ]);
  });

  it('starts tomorrow once its time has passed today', () => {
    expect(
      upcomingDates({ hour: 8, minute: 0 }, now, 2).map((d) => d.getDate()),
    ).toEqual([11]);
  });

  it('leaves today out on a rest day, even with its time still to come', () => {
    expect(
      upcomingDates({ hour: 12, minute: 30 }, now, 3, true).map((d) =>
        d.getDate(),
      ),
    ).toEqual([11, 12]);
  });

  it('only falls on the weekday for a weekly reminder', () => {
    const sundays = upcomingDates({ hour: 8, minute: 0, weekday: 1 }, now, 14);
    expect(sundays.map((d) => d.getDay())).toEqual([0, 0]);
    expect(sundays.map((d) => d.getDate())).toEqual([11, 18]);
    // A weekly reminder for today (Saturday), on a rest day, skips today and comes next week.
    const saturdays = upcomingDates(
      { hour: 18, minute: 0, weekday: 7 },
      now,
      14,
      true,
    );
    expect(saturdays.map((d) => d.getDate())).toEqual([17]);
  });
});
