import { healthAppName } from '@shared/utils/healthApp';
import { useSettings } from '../../domain/settings/SettingsContext';
import { useSleep } from '../../domain/sleep/SleepContext';
import { HealthAccess } from '../../domain/health/models/healthAccess';
import { sleepSummary } from '../models/sleepSummary';

/** The Settings line for sleep, which depends on whether the health app's nights are read. */
export function useSleepSummary(): string {
  const { settings } = useSettings();
  const sleep = useSleep();
  const reading =
    settings.healthData.readSleep && sleep.access === HealthAccess.Connected;
  return sleepSummary(settings, reading ? healthAppName() : null);
}
