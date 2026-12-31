import React from 'react';
import { render } from '@testing-library/react-native';
import * as Notifications from 'expo-notifications';

import { RemindersSync } from './RemindersSync';

jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(async () => ({ granted: true })),
  getAllScheduledNotificationsAsync: jest.fn(async () => [
    { identifier: 'tern-med-iron' },
  ]),
  cancelScheduledNotificationAsync: jest.fn(async () => {}),
  scheduleNotificationAsync: jest.fn(),
}));
jest.mock('@shared/state/ToastContext', () => ({
  useToast: () => ({ show: jest.fn() }),
}));
// Fresh settings, as after "Delete my data" or logging out of a synced account.
jest.mock('./domain/settings/SettingsContext', () => {
  const { initialSettings } = jest.requireActual(
    './domain/settings/models/appSettings',
  );
  const value = {
    settings: initialSettings,
    ready: true,
    loaded: true,
    updateSettings: jest.fn(),
  };
  return { useSettings: () => value };
});
jest.mock('./domain/activity/ActivityContext', () => ({
  useActivity: () => ({ ready: false, days: [] }),
}));
jest.mock('./domain/unwell-days/UnwellDaysContext', () => ({
  useUnwellDays: () => ({ todayIsUnwell: false }),
}));
jest.mock('./useDoneToday', () => ({
  useDoneToday: () => ({ done: {}, ready: true }),
}));

it('cancels reminders left from before the phone was erased', async () => {
  render(<RemindersSync />);
  await new Promise((resolve) => setImmediate(resolve));
  expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith(
    'tern-med-iron',
  );
  expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
});
