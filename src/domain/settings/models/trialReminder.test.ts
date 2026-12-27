import { trialGetsReminder, trialReminderAt } from './trialReminder';
import { TrialUnit } from '../../subscription/models/subscription';

describe('trialReminderAt', () => {
  const now = new Date('2026-12-21T12:00:00');

  it('is three days before the trial ends', () => {
    expect(trialReminderAt('2027-01-20T12:00:00', now)).toEqual(
      new Date('2027-01-17T12:00:00'),
    );
  });

  it('is nothing once that has passed', () => {
    expect(trialReminderAt('2026-12-23T12:00:00', now)).toBeNull();
  });
});

describe('trialGetsReminder', () => {
  it('is not promised for a trial too short to warn about', () => {
    expect(trialGetsReminder({ count: 3, unit: TrialUnit.Day })).toBe(false);
    expect(trialGetsReminder({ count: 4, unit: TrialUnit.Day })).toBe(true);
    expect(trialGetsReminder({ count: 1, unit: TrialUnit.Week })).toBe(true);
  });
});
