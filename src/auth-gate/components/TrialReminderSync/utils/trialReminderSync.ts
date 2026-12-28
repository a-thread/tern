import * as Notifications from 'expo-notifications';

import {
  TrialReminder,
  trialReminderAt,
} from '@/domain/settings/models/trialReminder';
import {
  CHANNEL_ID,
  hasPermission,
  setChannel,
} from '@/domain/settings/phoneNotifications';
import { t } from '@shared/i18n/i18n';

let lastTrialSync: Promise<unknown> = Promise.resolve();

/**
 * Replaces the trial-ending reminder; `null` (no trial, or cancelled) just clears it. Never
 * asks for permission: that waits for a reminder to be chosen. One at a time, like reminders.
 */
export function syncTrialReminder(trialEndsAt: string | null): Promise<void> {
  const sync = lastTrialSync.then(() => replaceTrialReminder(trialEndsAt));
  lastTrialSync = sync.catch(() => {});
  return sync;
}

async function replaceTrialReminder(trialEndsAt: string | null): Promise<void> {
  const at = trialEndsAt ? trialReminderAt(trialEndsAt, new Date()) : null;
  // Its time has come: leave one the phone may still be holding back.
  if (trialEndsAt && !at) return;
  await Notifications.cancelScheduledNotificationAsync(TrialReminder.ID).catch(
    () => {},
  );
  if (!at || !(await hasPermission())) return;
  await setChannel();
  await Notifications.scheduleNotificationAsync({
    identifier: TrialReminder.ID,
    content: {
      title: t('domain.reminders.trialTitle', {
        count: TrialReminder.DAYS_BEFORE,
      }),
      body: t('domain.reminders.trialBody'),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: at,
      channelId: CHANNEL_ID,
    },
  });
}
