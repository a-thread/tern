import { sortByOrder } from '../models/tracker';
import type { TodayItem } from './todayItem';
import { useSleepItems } from './useSleepItems';
import { useMealItems } from './useMealItems';
import { useWeightItems } from './useWeightItems';
import { useWaterItems } from './useWaterItems';
import { useCheckInItems } from './useCheckInItems';
import { useMedicationItems } from './useMedicationItems';
import { useMovementItems } from './useMovementItems';
import { useGoalItems } from './useGoalItems';

/** Every tracker's items for the viewed day, in order; "Left to do", "Today so far" and reminders all read these. */
export function useTodayItems(): TodayItem[] {
  return sortByOrder([
    ...useSleepItems(),
    ...useMealItems(),
    ...useWeightItems(),
    ...useWaterItems(),
    ...useCheckInItems(),
    ...useMedicationItems(),
    ...useMovementItems(),
    ...useGoalItems(),
  ]);
}
