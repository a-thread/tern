import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

import { dayNumber, variantFor } from './models/mealMessages';
import {
  isQuietToday,
  NOTHING_DONE,
  restDayTriggers,
  type DoneToday,
} from './models/reminderQuiet';
import {
  NotificationLimits,
  planReminders,
  rotationDays,
} from './models/reminderPlan';
import { reminderTimeOn, upcomingDates } from './models/reminderTimes';
import type {
  PlanExtras,
  PlannedReminder,
  ReminderConfig,
} from './models/reminder';
import { notificationData, reminderTarget } from './models/notificationTarget';
import {
  cancelScheduled,
  CHANNEL_ID,
  ScheduleGroup,
  prepareToNotify,
} from './phoneNotifications';

/** Days of rotating reminders to schedule; reopening the app tops them up. */
const ROTATE_DAYS = 14;

export enum SyncResult {
  Ok = 'ok',
  Denied = 'denied',
}

/** Days to come left quiet, which medication never is. */
const aheadFor = (r: PlannedReminder, done: DoneToday) =>
  r.key === 'medication' ? [] : done.quietAhead;

function rotated(
  r: PlannedReminder,
  now: Date,
  skipToday: boolean,
  days: number,
  skipDays: readonly string[],
): { id: string; title: string; body: string; date: Date }[] {
  const skip = new Set(skipDays.map((d) => reminderTimeOn(r, d).getTime()));
  return upcomingDates(r, now, days, skipToday)
    .filter((date) => !skip.has(date.getTime()))
    .map((date, i) => {
      const { title, body } = variantFor(r.variants ?? [r], dayNumber(date));
      return { id: `${r.id}-${i}`, title, body, date };
    });
}

type SyncArgs = Parameters<typeof replaceReminders>;

let running: Promise<unknown> = Promise.resolve();
let waiting: { args: SyncArgs; result: Promise<SyncResult> } | null = null;

/**
 * Skips today for goals already met. One sync at a time, with only the newest change waiting:
 * overlapping syncs could leave behind a reminder the newer one dropped.
 */
export function syncReminders(
  config: ReminderConfig | null,
  extras?: PlanExtras,
  done: DoneToday = NOTHING_DONE,
): Promise<SyncResult> {
  const args: SyncArgs = [config, extras, done];
  if (waiting) {
    waiting.args = args;
    return waiting.result;
  }
  const result = running.then(() => {
    const newest = waiting?.args ?? args;
    waiting = null;
    return replaceReminders(...newest);
  });
  waiting = { args, result };
  running = result.catch(() => {});
  return result;
}

/** In line with the syncs, so one still running can't schedule after it. */
export const clearReminders = () => syncReminders(null);

async function replaceReminders(
  config: ReminderConfig | null,
  extras: PlanExtras | undefined,
  done: DoneToday,
): Promise<SyncResult> {
  const plan = config ? planReminders(config, extras) : [];

  // Replace Tern reminders; streak alerts sync separately.
  await cancelScheduled(ScheduleGroup.Reminders);
  if (plan.length === 0) return SyncResult.Ok;
  if (!(await prepareToNotify())) return SyncResult.Denied;

  const now = new Date();
  // Keep rotating reminders within iOS's 64-notification limit.
  const days = rotationDays(
    plan,
    Platform.OS === 'ios' ? NotificationLimits.IOS_PENDING : Infinity,
    ROTATE_DAYS,
    (r) => isQuietToday(r, done) || aheadFor(r, done).length > 0,
  );
  for (const r of plan) {
    const quiet = isQuietToday(r, done);
    const ahead = aheadFor(r, done);
    if (r.variants) {
      for (const d of rotated(r, now, quiet, days, ahead)) {
        await Notifications.scheduleNotificationAsync({
          identifier: d.id,
          content: {
            title: d.title,
            body: d.body,
            data: notificationData(reminderTarget(r)),
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: d.date,
            channelId: CHANNEL_ID,
          },
        });
      }
      continue;
    }
    // Repeating triggers cannot skip today, so use one-off rest-day triggers.
    const restTriggers =
      quiet || ahead.length
        ? restDayTriggers(r, now, { today: quiet, ahead })
        : [];
    if (restTriggers.length) {
      for (const t of restTriggers) {
        await Notifications.scheduleNotificationAsync({
          identifier: t.id,
          content: {
            title: r.title,
            body: r.body,
            data: notificationData(reminderTarget(r)),
          },
          trigger:
            'date' in t
              ? {
                  type: Notifications.SchedulableTriggerInputTypes.DATE,
                  date: t.date,
                  channelId: CHANNEL_ID,
                }
              : {
                  type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
                  weekday: t.weekday,
                  hour: r.hour,
                  minute: r.minute,
                  channelId: CHANNEL_ID,
                },
        });
      }
      continue;
    }
    await Notifications.scheduleNotificationAsync({
      identifier: r.id,
      content: {
        title: r.title,
        body: r.body,
        data: notificationData(reminderTarget(r)),
      },
      trigger: r.weekday
        ? {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday: r.weekday,
            hour: r.hour,
            minute: r.minute,
            channelId: CHANNEL_ID,
          }
        : {
            type: Notifications.SchedulableTriggerInputTypes.DAILY,
            hour: r.hour,
            minute: r.minute,
            channelId: CHANNEL_ID,
          },
    });
  }
  return SyncResult.Ok;
}
