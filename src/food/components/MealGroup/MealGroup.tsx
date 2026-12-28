import React, { type ReactElement } from 'react';
import { View } from 'react-native';

import { Group, GroupLabel } from '@shared/components/ui';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { useToast } from '@shared/state/ToastContext';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';
import { useSettings } from '@/domain/settings/SettingsContext';
import { mealTotals, Meals } from '@/domain/food/models/meals';
import { type FoodEntry, type Meal } from '@/domain/food/models/foodEntry';
import { useFood } from '@/domain/food/FoodContext';
import { useFoodDisplay } from '@/domain/food/hooks/useFoodDisplay';
import { useMealCheckIns } from '@/domain/meal-check-ins/MealCheckInsContext';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { type useFoodTips } from '../../hooks/useFoodTips';
import { AddRow } from '../AddRow/AddRow';
import { MealCheckInRow } from './components/MealCheckInRow/MealCheckInRow';
import { QuietRow } from '../QuietRow/QuietRow';
import { SwipeToRemove } from '../SwipeToRemove/SwipeToRemove';
import { FoodRow } from './components/FoodRow/FoodRow';
import { SkippedRow } from './components/SkippedRow/SkippedRow';

/** The tip anchors come from the screen's one `useFoodTips`, which owns their state. */
type TipAnchors = Pick<
  ReturnType<typeof useFoodTips>,
  'skipMeal' | 'skipMealRef' | 'firstFoodId' | 'firstFoodRef'
>;

/** One meal's section of the day: its foods, plan, and the rows under them. */
export function MealGroup({
  meal,
  label,
  tips,
}: {
  meal: Meal;
  label: string;
  tips: TipAnchors;
}) {
  const { isToday, editable, planning } = useViewedDay();
  // A day ahead takes food as a plan; nothing else is written there.
  const writable = editable || planning;
  const when = isToday ? t('shared.when.today') : t('shared.when.yesterday');
  const navigation = useRootNavigation();
  const { settings } = useSettings();
  const { showCalories } = useFoodDisplay();
  const mealCheckIns = useMealCheckIns();
  const toast = useToast();
  const {
    foodLog,
    plannedLog,
    workingLog,
    skippedMeals,
    setMealSkipped,
    removeFoodEntry,
    addFoodEntry,
    markEaten,
    markMealEaten,
  } = useFood();

  const items = foodLog.filter((f) => f.meal === meal);
  // Before yesterday a plan that wasn't eaten is just left out.
  const planned = writable ? plannedLog.filter((f) => f.meal === meal) : [];
  const cals = formatNumber(Math.round(mealTotals(workingLog, meal)));
  const core = Meals.CORE.includes(meal);
  const skipped = skippedMeals.includes(meal);
  const name = label.toLowerCase();

  // Before yesterday a day is only looked at: meals with nothing in them are left out.
  if (!writable && !items.length && !skipped) return null;

  // A swipe removes at once, so the toast offers it back (as a new entry in the same meal,
  // still planned if it was).
  const removeWithUndo = ({ id, ...entry }: FoodEntry) => {
    removeFoodEntry(id);
    toast.show(t('food.food.removed', { name: entry.name }), {
      label: t('shared.action.undo'),
      onPress: () => addFoodEntry(entry),
    });
  };
  const edit = (id: string) => () =>
    navigation.navigate('EditFood', { entryId: id });
  const rowProps = {
    showTiers: settings.showTiers,
    showTierNumber: settings.showTierNumber,
    showCalories,
  };

  const saveOrSkip: ReactElement[] = [];
  if (writable && (planning ? planned : items).length) {
    saveOrSkip.push(
      <QuietRow
        key='save'
        icon='bookmark-outline'
        text={t('food.food.saveAsMeal')}
        onPress={() => navigation.navigate('SaveMeal', { meal })}
      />,
    );
  } else if (
    // A meal with a plan in it isn't one to mark as "nothing".
    writable &&
    core &&
    !skipped &&
    !planning &&
    !planned.length
  ) {
    saveOrSkip.push(
      // The first open meal's is where the "counts as logged" tip points.
      <View
        key='skip'
        ref={meal === tips.skipMeal ? tips.skipMealRef : undefined}
        collapsable={false}
      >
        <QuietRow
          icon='minus'
          text={t('food.food.no', { name, when })}
          onPress={() => setMealSkipped(meal, true)}
        />
      </View>,
    );
  }
  // A meal with food in it can be checked in on (a past day shows only one that was).
  const showCheckIn =
    mealCheckIns.enabled &&
    items.length > 0 &&
    (editable || mealCheckIns.forMeal(meal) !== undefined);

  return (
    <View>
      <GroupLabel>{showCalories ? `${label} · ${cals}` : label}</GroupLabel>
      <Group>
        {[
          ...(skipped && !items.length
            ? [
                editable ? (
                  <SkippedRow
                    key='skipped'
                    text={t('food.food.no', { name, when })}
                    onUndo={() => setMealSkipped(meal, false)}
                  />
                ) : (
                  <SkippedRow
                    key='skipped'
                    text={t('food.food.no2', { name })}
                  />
                ),
              ]
            : []),
          ...items.map((item) =>
            editable ? (
              // The first food is where the swipe tip points.
              <View
                key={item.id}
                ref={
                  item.id === tips.firstFoodId ? tips.firstFoodRef : undefined
                }
                collapsable={false}
              >
                <SwipeToRemove onRemove={() => removeWithUndo(item)}>
                  <FoodRow item={item} {...rowProps} onPress={edit(item.id)} />
                </SwipeToRemove>
              </View>
            ) : (
              <FoodRow key={item.id} item={item} {...rowProps} />
            ),
          ),
          ...planned.map((item) => (
            <SwipeToRemove key={item.id} onRemove={() => removeWithUndo(item)}>
              <FoodRow
                item={item}
                {...rowProps}
                onPress={edit(item.id)}
                // Planned food counts only once it's marked eaten, on the day or after.
                onAte={editable ? () => markEaten(item.id) : undefined}
              />
            </SwipeToRemove>
          )),
          // One tap for a meal eaten as planned.
          ...(editable && planned.length > 1
            ? [
                <QuietRow
                  key='ate-all'
                  icon='check-all'
                  text={t('food.food.ateAll')}
                  accessibilityLabel={t('food.food.markAllAte', { name })}
                  onPress={() => markMealEaten(meal)}
                />,
              ]
            : []),
          ...(showCheckIn
            ? [<MealCheckInRow key='check-in' meal={meal} />]
            : []),
          ...(writable
            ? [
                <AddRow
                  key='add'
                  label={t('food.food.addFood')}
                  onPress={() => navigation.navigate('LogFood', { meal })}
                />,
              ]
            : []),
          ...saveOrSkip,
          ...(items.length || planned.length
            ? [
                <QuietRow
                  key='copy'
                  icon='content-copy'
                  text={t('food.food.copyToAnotherDay')}
                  onPress={() => navigation.navigate('CopyFood', { meal })}
                />,
              ]
            : []),
        ]}
      </Group>
    </View>
  );
}
