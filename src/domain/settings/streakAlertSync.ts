import * as Notifications from 'expo-notifications';

import {
  notificationData,
  streakAlertTarget,
} from './models/notificationTarget';
import { planStreakAlerts, type StreakAlertInput } from './models/streakAlerts';
import {
  cancelScheduled,
  CHANNEL_ID,
  ScheduleGroup,
  hasPermission,
  prepareToNotify,
} from './phoneNotifications';

let lastStreakSync: Promise<unknown> = Promise.resolve();

/** With `mayAsk`, asks for notification permission if needed. One at a time, like reminders. */
export function syncStreakAlerts(
  input: StreakAlertInput,
  mayAsk = false,
): Promise<void> {
  const sync = lastStreakSync.then(() => replaceStreakAlerts(input, mayAsk));
  lastStreakSync = sync.catch(() => {});
  return sync;
}

async function replaceStreakAlerts(
  input: StreakAlertInput,
  mayAsk: boolean,
): Promise<void> {
  await cancelScheduled(ScheduleGroup.StreakAlerts);
  const plan = planStreakAlerts(input);
  if (plan.length === 0) return;
  const allowed = mayAsk ? await prepareToNotify() : await hasPermission();
  if (!allowed) return;
  for (const a of plan) {
    await Notifications.scheduleNotificationAsync({
      identifier: a.id,
      content: {
        title: a.title,
        body: a.body,
        data: notificationData(streakAlertTarget(a.id)),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: a.at,
        channelId: CHANNEL_ID,
      },
    });
  }
}
