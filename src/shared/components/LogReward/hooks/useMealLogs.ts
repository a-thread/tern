import { useViewedDay } from '@shared/state/ViewedDayContext';
import { useFood } from '@/domain/food/FoodContext';
import { useSettings } from '@/domain/settings/SettingsContext';
import { LogKind } from '../models/logKind';
import type { DayLogs } from '../models/logged';

export function useMealLogs(): DayLogs {
  const { day } = useViewedDay();
  const { settings } = useSettings();
  const food = useFood();

  return {
    [LogKind.Meals]:
      settings.trackFood && food.loadedDay === day
        ? food.foodLog
            .filter((f) => !food.wasPutBack(f.id))
            .map((f) => ({ id: f.id, spot: f.meal }))
        : null,
  };
}
