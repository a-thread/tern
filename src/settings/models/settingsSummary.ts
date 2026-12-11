import type { AppSettings } from '../../domain/settings/models/appSettings';
import { HealthAccess } from '../../domain/health/models/healthAccess';
import { HealthAppState } from '../../domain/health/models/healthAppState';
import { remindersOn } from '../../domain/settings/models/reminderPlan';
import { t } from '@shared/i18n/i18n';
import { listText } from '@shared/i18n/listText';

/** Medication counts once, however many remind. */
export function activeReminderCount(s: AppSettings): number {
  return Object.values(
    remindersOn(s.reminders, { ...s, readSteps: s.healthData.readSteps }),
  ).filter(Boolean).length;
}

/** The Settings index line for reminders: "4 on", or "Off". */
export function remindersSummary(s: AppSettings): string {
  const n = activeReminderCount(s);
  return n
    ? t('settings.settingsSummary.on', { reminders: n })
    : t('settings.settingsSummary.off');
}

/** "Steps, workouts and sleep": the first word capitalized, as a summary line starts. */
function readList(words: string[]): string {
  const list =
    words.length < 3
      ? listText(words, 'and')
      : t('shared.list.comma', {
          first: words[0],
          next: listText(words.slice(1), 'and'),
        });
  return list.charAt(0).toUpperCase() + list.slice(1);
}

/** What is actually being read: a type counts only when it's switched on and allowed. */
export function healthDataSummary(
  s: AppSettings,
  app: HealthAppState,
  access: { steps: HealthAccess; workouts: HealthAccess; sleep: HealthAccess },
): string {
  if (app === HealthAppState.NotInstalled)
    return t('settings.settingsSummary.notInstalled');
  if (app === HealthAppState.NeedsUpdate)
    return t('settings.settingsSummary.needsUpdate');
  if (app !== HealthAppState.Ready)
    return t('settings.settingsSummary.notAvailable');
  // Workouts only count as movement, so they aren't read without it.
  const types = [
    {
      want: s.healthData.readSteps,
      access: access.steps,
      word: t('settings.settingsSummary.stepsWord'),
    },
    {
      want: s.healthData.readWorkouts && s.trackMovement,
      access: access.workouts,
      word: t('settings.settingsSummary.workoutsWord'),
    },
    {
      want: s.healthData.readSleep,
      access: access.sleep,
      word: t('settings.settingsSummary.sleepWord'),
    },
  ];
  const read = types.filter(
    (x) => x.want && x.access === HealthAccess.Connected,
  );
  if (read.length) return readList(read.map((x) => x.word));
  return types.some((x) => x.want && x.access !== HealthAccess.Unavailable)
    ? t('settings.settingsSummary.notConnected')
    : t('settings.settingsSummary.notReadingAnything');
}
