import { useFood } from '../../domain/food/FoodContext';
import { Meal } from '../../domain/food/models/foodEntry';
import {
  allMealsLogged,
  mealDone,
  mealWord,
} from '../../domain/food/models/meals';
import { useFoodDisplay } from '../../domain/food/hooks/useFoodDisplay';
import { useSettings } from '../../domain/settings/SettingsContext';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { formatNumber } from '@shared/i18n/formatNumber';
import { t } from '@shared/i18n/i18n';
import { listText } from '@shared/i18n/listText';
import { mealsLogged, nextMeal } from '../models/mealRows';
import { TrackerId, TrackerOrder } from '../models/tracker';
import type { TodayItem } from './todayItem';

const capitalize = (word: string) =>
  word.charAt(0).toUpperCase() + word.slice(1);

/** The next meal to log, the meals done, and lunch and dinner on their own for their reminders. */
export function useMealItems(): TodayItem[] {
  const { day, editable } = useViewedDay();
  const { settings } = useSettings();
  const { showCalories } = useFoodDisplay();
  const food = useFood();
  // With food off, past logs are kept but nothing about meals shows.
  const foodLog = settings.trackFood ? food.foodLog : [];
  const skippedMeals = settings.trackFood ? food.skippedMeals : [];
  // Reminders count meals whether or not food is tracked, once the day's log is in.
  const loaded = food.loadedDay === day;
  const covers = (meal: Meal) =>
    loaded && mealDone(meal, food.foodLog, food.skippedMeals);

  const next =
    settings.trackFood && editable ? nextMeal(foodLog, skippedMeals) : null;
  const logged = mealsLogged(foodLog);
  // Meals done: those with food, then those marked "nothing today".
  const done = [
    ...(logged?.names ?? []).map((m) => capitalize(mealWord(m))),
    ...skippedMeals.map((m) =>
      t('today.useDayItems.no', { meal: mealWord(m) }),
    ),
  ];

  const item = (meal: Meal): TodayItem => ({
    id: TrackerId.Meals,
    key: `meals-${meal}`,
    subject: meal,
    order: TrackerOrder.MEALS,
    doneForReminders: covers(meal),
  });
  return [
    {
      id: TrackerId.Meals,
      key: 'meals',
      order: TrackerOrder.MEALS,
      doneForReminders:
        loaded && allMealsLogged(food.foodLog, food.skippedMeals),
      todo: next
        ? {
            title: next.title,
            sub: next.sub,
            icon: {
              name: 'silverware-fork-knife',
              color: 'kelp',
              bg: 'kelpTint',
            },
            chevron: true,
            onPress: ({ navigation }) =>
              navigation.navigate('LogFood', { meal: next.meal }),
          }
        : undefined,
      done: done.length
        ? {
            title: t('today.doneList.mealsLogged'),
            sub:
              listText(done, 'comma') +
              (showCalories && logged
                ? t('today.doneList.cal', {
                    calories: formatNumber(logged.calories),
                  })
                : ''),
            brief: logged
              ? t('today.doneList.mealsBrief', { count: logged.names.length })
              : t('today.doneList.mealsSkippedBrief'),
            chevron: true,
            onPress: ({ navigation }) =>
              navigation.navigate('Tabs', { screen: 'Food' }),
          }
        : undefined,
    },
    // The midday and evening reminders are about lunch and dinner alone.
    item(Meal.Lunch),
    item(Meal.Dinner),
  ];
}
