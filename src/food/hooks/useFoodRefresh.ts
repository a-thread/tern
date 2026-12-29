import { usePullToRefresh } from '@shared/hooks/usePullToRefresh';
import { useDigestion } from '../../domain/digestion/DigestionContext';
import { useFood } from '../../domain/food/FoodContext';
import { useMealCheckIns } from '../../domain/meal-check-ins/MealCheckInsContext';
import { useWater } from '../../domain/water/WaterContext';

/** Pull to refresh for everything the Food tab shows. */
export function useFoodRefresh() {
  return usePullToRefresh([
    useFood().reload,
    useWater().reload,
    useMealCheckIns().reload,
    useDigestion().reload,
  ]);
}
