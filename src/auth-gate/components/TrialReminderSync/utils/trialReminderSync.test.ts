import * as Notifications from 'expo-notifications';

import { syncTrialReminder } from './trialReminderSync';

jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(async () => ({ granted: true })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
  setNotificationChannelAsync: jest.fn(),
  getAllScheduledNotificationsAsync: jest.fn(async () => []),
  cancelScheduledNotificationAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  AndroidImportance: { DEFAULT: 3 },
  SchedulableTriggerInputTypes: {
    DATE: 'date',
    DAILY: 'daily',
    WEEKLY: 'weekly',
  },
}));

const schedule = Notifications.scheduleNotificationAsync as jest.Mock;
const ids = () => schedule.mock.calls.map(([r]) => r.identifier as string);

describe('syncTrialReminder', () => {
  const allowed = Notifications.getPermissionsAsync as jest.Mock;
  const ask = Notifications.requestPermissionsAsync as jest.Mock;
  const cancel = Notifications.cancelScheduledNotificationAsync as jest.Mock;

  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date(2026, 9, 10, 10, 0));
    jest.clearAllMocks();
    cancel.mockResolvedValue(undefined);
  });
  afterEach(() => jest.useRealTimers());

  it('schedules one reminder before the trial ends', async () => {
    await syncTrialReminder(new Date(2026, 10, 10, 10, 0).toISOString());
    expect(ids()).toEqual(['tern-trial']);
  });

  it('never asks for permission', async () => {
    allowed.mockResolvedValueOnce({ granted: false });
    await syncTrialReminder(new Date(2026, 10, 10, 10, 0).toISOString());
    expect(ask).not.toHaveBeenCalled();
    expect(schedule).not.toHaveBeenCalled();
  });

  it('only clears it without a trial', async () => {
    await syncTrialReminder(null);
    expect(cancel).toHaveBeenCalledWith('tern-trial');
    expect(schedule).not.toHaveBeenCalled();
  });

  it('leaves a due reminder for the phone to deliver', async () => {
    await syncTrialReminder(new Date(2026, 9, 11, 10, 0).toISOString());
    expect(cancel).not.toHaveBeenCalled();
    expect(schedule).not.toHaveBeenCalled();
  });
});
