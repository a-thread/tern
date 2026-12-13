import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { radius, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { BigButton, Group, GroupLabel, Stepper } from '@shared/components/ui';
import { Meals } from '@/domain/food/models/meals';
import { useFood } from '@/domain/food/FoodContext';
import { countText } from '@/domain/food/models/servings';
import { MealPicker } from '@/food/components/MealPicker/MealPicker';
import { useFoodDisplay } from '@/domain/food/hooks/useFoodDisplay';
import {
  isRecipe,
  itemsToEntries,
  recipeEntry,
  scaleServings,
  type SavedMeal,
  type SavedMealItem,
} from '@/domain/saved-meals/models/savedMeals';
import { loggedAsResult } from '../../models/recentFoods';
import { scaledTotals, stepScale } from '@/domain/saved-meals/models/mealDraft';
import type { LogFoodStackParamList } from '../../navigation';
import ItemRow from '@/food/components/ItemRow/ItemRow';
import { RecipeServings } from '@/food/components/RecipeServings/RecipeServings';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

type Nav = NativeStackNavigationProp<LogFoodStackParamList>;

/** A recipe is added as one entry, by the serving. */
export function useMealAdder(
  items: SavedMealItem[],
  initialMeal: Parameters<typeof itemsToEntries>[1],
  navigation: Nav,
  recipe?: Pick<SavedMeal, 'name' | 'servings'>,
) {
  const { addFoodEntries } = useFood();
  const { showCalories, showMacros } = useFoodDisplay();
  const [target, setTarget] = useState(initialMeal);
  const [scale, setScale] = useState(1);
  const [eaten, setEaten] = useState(1);
  const batch = recipe !== undefined && isRecipe(recipe) ? recipe : null;

  // A recipe's numbers are per serving; anything else is the whole meal at the chosen scale.
  const totals = batch
    ? recipeEntry({ ...batch, items }, 1, target)
    : scaledTotals(items, scale);
  const summary =
    (showCalories
      ? t(
          batch
            ? 'food.mealAdder.foodsCalPerServing'
            : 'food.mealAdder.foodsCal',
          {
            count: items.length,
            calories: formatNumber(Math.round(totals.calories)),
          },
        )
      : t('food.mealAdder.foods', { count: items.length })) +
    (showMacros
      ? t(
          batch
            ? 'food.mealAdder.gProteinPerServing'
            : 'food.mealAdder.gProtein',
          { protein: Math.round(totals.protein) },
        )
      : '');

  const add = () => {
    addFoodEntries(
      batch
        ? [
            recipeEntry(
              { ...batch, items },
              Math.min(eaten, batch.servings),
              target,
            ),
          ]
        : itemsToEntries(items, target, scale),
    );
    navigation.goBack();
  };

  // Just this food: the Details screen, starting from the amount it has here, so it can be changed first.
  const addOne = (index: number) => {
    const [entry] = itemsToEntries([items[index]], target, scale);
    navigation.navigate('FoodDetail', {
      meal: target,
      result: loggedAsResult(entry),
    });
  };

  return {
    target,
    setTarget,
    scale,
    setScale,
    eaten,
    setEaten,
    /** How many servings the recipe makes; null for a meal that is logged food by food. */
    makes: batch ? batch.servings : null,
    summary,
    add,
    addOne,
  };
}

/** The foods in a meal, the portion stepper, the meal to add to, and the Add button. */
export function MealAdder({
  items,
  adder,
  itemsLabel,
  scaleNoun,
}: {
  items: SavedMealItem[];
  adder: ReturnType<typeof useMealAdder>;
  /** Heading over the foods, e.g. "What you had". */
  itemsLabel: string;
  /** What the portion is relative to: "logged" or "saved". */
  scaleNoun: string;
}) {
  const s = useStyles();
  const {
    target,
    setTarget,
    scale,
    setScale,
    eaten,
    setEaten,
    makes,
    add,
    addOne,
  } = adder;
  const targetLabel =
    Meals.OPTIONS.find((m) => m.key === target)?.label ?? target;
  return (
    <>
      {makes === null ? (
        <>
          <GroupLabel>
            {t('food.mealAdder.tapAFoodTo', { itemsLabel })}
          </GroupLabel>
          <Group>
            {items.map((item, i) => (
              <ItemRow
                key={`${item.name}-${i}`}
                item={{
                  ...item,
                  servings: scaleServings(item.servings, scale),
                }}
                onPress={() => addOne(i)}
              />
            ))}
          </Group>

          <GroupLabel>{t('food.mealAdder.portion')}</GroupLabel>
          <View style={[s.card, s.scaleRow]}>
            <View style={{ flex: 1 }}>
              <Text style={s.scaleTitle}>
                {scale === 1
                  ? t('food.mealAdder.as', { scaleNoun })
                  : t('food.mealAdder.as2', {
                      scale: countText(scale),
                      scaleNoun,
                    })}
              </Text>
              <Text style={s.scaleSub}>
                {t('food.mealAdder.scalesEveryFoodIn')}
              </Text>
            </View>
            <Stepper
              value={`${countText(scale)}×`}
              onDecrement={() => setScale((v) => stepScale(v, -1))}
              onIncrement={() => setScale((v) => stepScale(v, 1))}
              decrementLabel={t('food.mealAdder.smallerPortion')}
              incrementLabel={t('food.mealAdder.largerPortion')}
              valueMinWidth={44}
            />
          </View>
        </>
      ) : (
        <>
          <GroupLabel>
            {t('food.mealAdder.theWholeBatchServings', { itemsLabel, makes })}
          </GroupLabel>
          <Group>
            {items.map((item, i) => (
              <ItemRow key={`${item.name}-${i}`} item={item} />
            ))}
          </Group>

          <GroupLabel>{t('food.mealAdder.portion')}</GroupLabel>
          <RecipeServings value={eaten} makes={makes} onChange={setEaten} />
        </>
      )}

      <GroupLabel>{t('food.mealAdder.addTo')}</GroupLabel>
      <View style={s.card}>
        <MealPicker
          value={target}
          onChange={setTarget}
          options={Meals.OPTIONS}
        />
      </View>

      <View style={s.action}>
        <BigButton
          label={t(
            makes === null
              ? 'food.mealAdder.addAllToMeal'
              : 'food.mealAdder.addToMeal',
            { meal: targetLabel.toLowerCase() },
          )}
          onPress={add}
        />
      </View>
    </>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: space.md,
    },
    action: { marginTop: space.lg },
    scaleRow: { flexDirection: 'row', alignItems: 'center' },
    scaleTitle: typography.rowTitle,
    scaleSub: { ...typography.caption, marginTop: 1 },
  }),
);
