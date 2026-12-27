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
import { TrialReminder, trialReminderAt } from './models/trialReminder';
import {
  notificationData,
  reminderTarget,
  streakAlertTarget,
} from './models/notificationTarget';
import {
  planStreakAlerts,
  StreakAlerts,
  type StreakAlertInput,
} from './models/streakAlerts';
import { t } from '@shared/i18n/i18n';

const CHANNEL_ID = 'reminders';

/** Days of rotating reminders to schedule; reopening the app tops them up. */
const ROTATE_DAYS = 14;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export enum SyncResult {
  Ok = 'ok',
  Denied = 'denied',
}

async function setChannel(): Promise<void> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: t('domain.reminders.channel'),
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
}

async function ensurePermission(): Promise<boolean> {
  let { granted } = await Notifications.getPermissionsAsync();
  if (!granted) ({ granted } = await Notifications.requestPermissionsAsync());
  if (!granted) return false;
  await setChannel();
  return true;
}

/** Cancel scheduled notifications, preserving the selected group. */
async function cancelScheduled(streak: boolean) {
  const scheduled =
    await Notifications.getAllScheduledNotificationsAsync().catch(() => []);
  await Promise.all(
    scheduled
      .filter(
        (n) =>
          n.identifier !== TrialReminder.ID &&
          StreakAlerts.ALL_IDS.includes(n.identifier) === streak,
      )
      .map((n) =>
        Notifications.cancelScheduledNotificationAsync(n.identifier).catch(
          () => {},
        ),
      ),
  );
}

/** Days to come left quiet, which medication never is. */
const aheadFor = (r: PlannedReminder, done: DoneToday) =>
  r.key === 'medication' ? [] : done.quietAhead;

/** Build dated reminders with wording chosen for each day. */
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
 * Sync reminders, skipping today for goals already met. Resumes at the next sync.
 * One at a time, as overlapping syncs could leave behind a reminder the newer one dropped. While
 * one runs, only the newest change waits.
 */
export function syncReminders(
  config: ReminderConfig,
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

async function replaceReminders(
  config: ReminderConfig,
  extras: PlanExtras | undefined,
  done: DoneToday,
): Promise<SyncResult> {
  const plan = planReminders(config, extras);

  // Replace Tern reminders; streak alerts sync separately.
  await cancelScheduled(false);
  if (plan.length === 0) return SyncResult.Ok;
  if (!(await ensurePermission())) return SyncResult.Denied;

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
  await cancelScheduled(true);
  const plan = planStreakAlerts(input);
  if (plan.length === 0) return;
  const granted = mayAsk
    ? await ensurePermission()
    : (await Notifications.getPermissionsAsync()).granted;
  if (!granted) return;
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
  if (!at || !(await Notifications.getPermissionsAsync()).granted) return;
  await setChannel();
  await Notifications.scheduleNotificationAsync({
    identifier: TrialReminder.ID,
    content: {
      title: t('domain.reminders.trialTitle'),
      body: t('domain.reminders.trialBody'),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: at,
      channelId: CHANNEL_ID,
    },
  });
}
