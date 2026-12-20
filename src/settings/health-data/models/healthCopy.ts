import { Platform } from 'react-native';

import { formatNumber } from '@shared/i18n/formatNumber';
import { t } from '@shared/i18n/i18n';
import { healthAccessPath } from '@shared/utils/healthApp';
import { formatLoggedAt } from '@/domain/weight/models/weightEntry';
import { HealthAppState } from '@/domain/health/models/healthAppState';
import { HealthRowState, HealthSummaryAction } from './healthRows';

export function statusLine(args: {
  ready: boolean;
  app: HealthAppState;
  action: HealthSummaryAction;
  reading: boolean;
  lastSynced: Date | null;
  healthApp: string;
}): string {
  const { app, healthApp } = args;
  if (!args.ready) return '';
  if (app === HealthAppState.NotInstalled)
    return t('settings.healthData.notInstalled', { healthApp });
  if (app === HealthAppState.NeedsUpdate)
    return t('settings.healthData.needsUpdate', { healthApp });
  if (app !== HealthAppState.Ready)
    return t('settings.healthData.notAvailableOnThis');
  if (args.action === HealthSummaryAction.Connect)
    return t('settings.healthData.notConnected');
  if (!args.reading) return t('settings.settingsSummary.notReadingAnything');
  if (!args.lastSynced) return t('settings.healthData.connected');
  return t('settings.healthData.lastSynced', {
    loggedAt: formatLoggedAt(args.lastSynced.toISOString()),
  });
}

/** What the app's own state says when its rows can't be shown; null when they can. */
export function unavailableNote(args: {
  ready: boolean;
  app: HealthAppState;
  trackMovement: boolean;
  healthApp: string;
}): string | null {
  if (!args.ready || args.app === HealthAppState.Ready) return null;
  if (args.app === HealthAppState.NotInstalled)
    return t('settings.healthData.installNote', { healthApp: args.healthApp });
  if (args.app === HealthAppState.NeedsUpdate)
    return t('settings.healthData.updateNote', { healthApp: args.healthApp });
  return args.trackMovement
    ? t('settings.healthData.withoutStepsMovementYou')
    : t('settings.healthData.noStepsTurnOn');
}

export function stepsSub(args: {
  row: HealthRowState;
  average: number | null;
  today: number;
  noSteps: boolean;
  healthApp: string;
}): string {
  if (args.row === HealthRowState.Off) return t('settings.healthData.stepsOff');
  if (args.row === HealthRowState.NeedsPermission)
    return t('settings.healthData.needsPermission');
  if (args.average !== null)
    return t('settings.healthData.stepsWeek', {
      steps: formatNumber(args.average),
    });
  if (!args.noSteps)
    return t('settings.healthData.stepsToday', {
      steps: formatNumber(args.today),
    });
  if (Platform.OS === 'ios')
    return t('settings.healthData.noStepsWeekIos', {
      healthAccessPath: healthAccessPath(),
    });
  return t('settings.healthData.noStepsWeek', { healthApp: args.healthApp });
}

export function workoutsSub(args: {
  trackMovement: boolean;
  row: HealthRowState;
  count: number;
}): string {
  if (!args.trackMovement) return t('settings.healthData.workoutsNeedMovement');
  if (args.row === HealthRowState.Off)
    return t('settings.healthData.workoutsOff');
  if (args.row === HealthRowState.NeedsPermission)
    return t('settings.healthData.needsPermission');
  if (args.count > 0)
    return t('settings.healthData.workoutsWeek', { count: args.count });
  return t('settings.healthData.noWorkoutsWeek');
}

export function sleepSub(args: {
  row: HealthRowState;
  readError: string | null;
  count: number;
}): string {
  if (args.row === HealthRowState.Off) return t('settings.healthData.sleepOff');
  if (args.row === HealthRowState.NeedsPermission)
    return t('settings.healthData.needsPermission');
  if (args.readError)
    return t('settings.healthData.sleepReadError', { error: args.readError });
  if (args.count > 0)
    return t('settings.healthData.sleepWeek', { count: args.count });
  return t('settings.healthData.noSleepWeek');
}
