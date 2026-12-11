import type { AppSettings } from '../../domain/settings/models/appSettings';
import { HealthAccess } from '../../domain/health/models/healthAccess';
import { HealthAppState } from '../../domain/health/models/healthAppState';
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

/** What is actually being read: a type counts only when it's switched on and allowed. */
export function healthDataSummary(
  s: AppSettings,
  app: HealthAppState,
  access: { steps: HealthAccess; workouts: HealthAccess },
): string {
  if (app === HealthAppState.NotInstalled)
    return t('settings.settingsSummary.notInstalled');
  if (app === HealthAppState.NeedsUpdate)
    return t('settings.settingsSummary.needsUpdate');
  if (app !== HealthAppState.Ready)
    return t('settings.settingsSummary.notAvailable');
  const wantSteps = s.healthData.readSteps;
  // Workouts only count as movement, so they aren't read without it.
  const wantWorkouts = s.healthData.readWorkouts && s.trackMovement;
  const readSteps = wantSteps && access.steps === HealthAccess.Connected;
  const readWorkouts =
    wantWorkouts && access.workouts === HealthAccess.Connected;
  if (!readSteps && !readWorkouts && (wantSteps || wantWorkouts))
    return t('settings.settingsSummary.notConnected');
  if (readSteps && readWorkouts)
    return t('settings.settingsSummary.stepsAndWorkouts');
  if (readSteps) return t('settings.settingsSummary.steps');
  if (readWorkouts) return t('settings.settingsSummary.workouts');
  return t('settings.settingsSummary.notReadingAnything');
}
