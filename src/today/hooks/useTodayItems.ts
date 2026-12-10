import { sortItems, type TodayItem } from '../models/todayItem';
import { useMealItems } from './useMealItems';
import { useWeightItems } from './useWeightItems';
import { useWaterItems } from './useWaterItems';
import { useCheckInItems } from './useCheckInItems';
import { useMedicationItems } from './useMedicationItems';
import { useMovementItems } from './useMovementItems';
import { useGoalItems } from './useGoalItems';

/** Every tracker's items for the viewed day, in order; "Left to do", "Today so far" and reminders all read these. */
export function useTodayItems(): TodayItem[] {
  return sortItems([
    ...useMealItems(),
    ...useWeightItems(),
    ...useWaterItems(),
    ...useCheckInItems(),
    ...useMedicationItems(),
    ...useMovementItems(),
    ...useGoalItems(),
  ]);
}
