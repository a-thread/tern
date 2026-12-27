import * as Notifications from 'expo-notifications';

import { StreakAlerts } from './models/streakAlerts';
import { cancelScheduled, ScheduleGroup } from './phoneNotifications';

jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  getAllScheduledNotificationsAsync: jest.fn(),
  cancelScheduledNotificationAsync: jest.fn(async () => undefined),
}));

const streak = StreakAlerts.ALL_IDS[0];
const reminder = 'tern-mood';
const cancel = jest.mocked(Notifications.cancelScheduledNotificationAsync);

describe('cancelScheduled', () => {
  beforeEach(() => {
    cancel.mockClear();
    jest
      .mocked(Notifications.getAllScheduledNotificationsAsync)
      .mockResolvedValue(
        [reminder, streak].map(
          (identifier) => ({ identifier }) as Notifications.NotificationRequest,
        ),
      );
  });

  it('leaves streak alerts in place when cancelling reminders', async () => {
    await cancelScheduled(ScheduleGroup.Reminders);
    expect(cancel.mock.calls).toEqual([[reminder]]);
  });

  it('leaves reminders in place when cancelling streak alerts', async () => {
    await cancelScheduled(ScheduleGroup.StreakAlerts);
    expect(cancel.mock.calls).toEqual([[streak]]);
  });
});
