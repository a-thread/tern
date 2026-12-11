import { HealthAccess } from '../../domain/health/models/healthAccess';
import { useActivity } from '../../domain/activity/ActivityContext';
import { useMovement } from '../../domain/movement/MovementContext';
import { useSettings } from '../../domain/settings/SettingsContext';
import { useSleep } from '../../domain/sleep/SleepContext';
import { healthDataSummary } from '../models/settingsSummary';

/** The Settings line for Health data, from what is switched on and what the health app allows. */
export function useHealthDataSummary(): string {
  const { settings } = useSettings();
  const { status, healthApp } = useActivity();
  const { workoutsAccess } = useMovement();
  const sleep = useSleep();
  return healthDataSummary(settings, healthApp, {
    steps: status,
    workouts: workoutsAccess,
    sleep: sleep.available ? sleep.access : HealthAccess.Unavailable,
  });
}
