import { useActivity } from '../../domain/activity/ActivityContext';
import { useMovement } from '../../domain/movement/MovementContext';
import { useSettings } from '../../domain/settings/SettingsContext';
import { healthDataSummary } from '../models/settingsSummary';

/** The Settings line for Health data, from what is switched on and what the health app allows. */
export function useHealthDataSummary(): string {
  const { settings } = useSettings();
  const { status, healthApp } = useActivity();
  const { workoutsAccess } = useMovement();
  return healthDataSummary(settings, healthApp, {
    steps: status,
    workouts: workoutsAccess,
  });
}
