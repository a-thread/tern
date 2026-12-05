import type { AppSettings } from '../../domain/settings/models/appSettings';
import { remindersOn } from '../../domain/settings/models/reminderPlan';
import { t } from '@shared/i18n/i18n';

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

/** Workouts are left out while movement isn't tracked. */
export function healthDataSummary(s: AppSettings): string {
  const { readSteps } = s.healthData;
  const readWorkouts = s.healthData.readWorkouts && s.trackMovement;
  if (readSteps && readWorkouts)
    return t('settings.settingsSummary.stepsAndWorkouts');
  if (readSteps) return t('settings.settingsSummary.steps');
  if (readWorkouts) return t('settings.settingsSummary.workouts');
  return t('settings.settingsSummary.notReadingAnything');
}
