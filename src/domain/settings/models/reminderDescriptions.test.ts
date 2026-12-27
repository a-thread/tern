import { describeReminders } from './reminderDescriptions';
import { Reminders } from './reminder';

describe('describeReminders', () => {
  it('words each schedule', () => {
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
