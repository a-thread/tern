import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

import { TrialReminder } from './models/trialReminder';
import { StreakAlerts } from './models/streakAlerts';
import { t } from '@shared/i18n/i18n';

export const CHANNEL_ID = 'reminders';

/** The two sets that sync separately, so each can be cancelled alone. */
export enum ScheduleGroup {
  Reminders = 'reminders',
  StreakAlerts = 'streakAlerts',
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function setChannel(): Promise<void> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: t('domain.reminders.channel'),
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
}

export async function hasPermission(): Promise<boolean> {
  return (await Notifications.getPermissionsAsync()).granted;
}

async function askForPermission(): Promise<boolean> {
  return (await Notifications.requestPermissionsAsync()).granted;
}

/** Asks for permission if Tern lacks it, and once allowed sets up the Android channel. */
export async function prepareToNotify(): Promise<boolean> {
  if (await hasPermission()) {
    await setChannel();
    return true;
  }
  if (!(await askForPermission())) return false;
  await setChannel();
  return true;
}

/** Cancels one group's notifications; the trial reminder belongs to neither. */
export async function cancelScheduled(group: ScheduleGroup) {
  const scheduled =
    await Notifications.getAllScheduledNotificationsAsync().catch(() => []);
  await Promise.all(
    scheduled
      .filter(
        (n) =>
          n.identifier !== TrialReminder.ID &&
          StreakAlerts.ALL_IDS.includes(n.identifier) ===
            (group === ScheduleGroup.StreakAlerts),
      )
      .map((n) =>
        Notifications.cancelScheduledNotificationAsync(n.identifier).catch(
          () => {},
        ),
      ),
  );
}
