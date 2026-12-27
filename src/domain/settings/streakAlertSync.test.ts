import * as Notifications from 'expo-notifications';

import { syncStreakAlerts } from './streakAlertSync';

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

describe('syncStreakAlerts without notification permission', () => {
  const streakOnly = {
    on: true,
    streak: 3,
    freezes: 1,
    todayOpen: true,
    now: new Date(2026, 9, 27, 9, 0),
  };
  const getPermissions = Notifications.getPermissionsAsync as jest.Mock;
  const requestPermissions = Notifications.requestPermissionsAsync as jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    getPermissions.mockResolvedValueOnce({ granted: false });
  });

  it('asks for it once a reminder has been chosen, then schedules', async () => {
    await syncStreakAlerts(streakOnly, true);
    expect(requestPermissions).toHaveBeenCalled();
    expect(schedule).toHaveBeenCalled();
  });

  it('waits for it, without asking, before then', async () => {
    await syncStreakAlerts(streakOnly);
    expect(requestPermissions).not.toHaveBeenCalled();
    expect(schedule).not.toHaveBeenCalled();
  });
});

describe('overlapping streak alert syncs', () => {
  const all = jest.mocked(Notifications.getAllScheduledNotificationsAsync);
  const cancel = jest.mocked(Notifications.cancelScheduledNotificationAsync);
  /** What the phone holds. */
  const set = new Set<string>();

  beforeEach(() => {
    set.clear();
    schedule.mockClear();
    all.mockImplementation(async () =>
      [...set].map(
        (identifier) => ({ identifier }) as Notifications.NotificationRequest,
      ),
    );
    cancel.mockImplementation(async (id) => void set.delete(id));
    schedule.mockImplementation(async (r) => void set.add(r.identifier));
  });
  afterEach(() => {
    all.mockImplementation(async () => []);
    cancel.mockReset();
    schedule.mockReset();
  });

  it('do the same for streak alerts, so none is left once the goal is met', async () => {
    const open = {
      on: true,
      streak: 3,
      freezes: 1,
      todayOpen: true,
      now: new Date(2026, 9, 27, 9, 0),
    };
    await syncStreakAlerts(open, true);
    expect(set.size).toBeGreaterThan(0);
    await Promise.all([
      syncStreakAlerts(open, true),
      syncStreakAlerts({ ...open, on: false }, true),
    ]);
    expect(set.size).toBe(0);
  });
});
