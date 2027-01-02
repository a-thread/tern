import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { BigButton, Group, GroupLabel, SheetNav } from '@shared/components/ui';
import { Meals, mealWord } from '@/domain/food/models/meals';
import type { Tier } from '@/domain/food/models/foodEntry';
import { useFood } from '@/domain/food/FoodContext';
import { useSavedMeals } from '@/domain/saved-meals/SavedMealsContext';
import { TierPicker } from '../../components/TierPicker/TierPicker';
import { FoodTypeLabel } from '../../components/FoodTypeLabel/FoodTypeLabel';
import { MeasurePicker } from '../../components/MeasurePicker/MeasurePicker';
import { ServingsStepper } from '../../components/ServingsStepper/ServingsStepper';
import { MealPicker } from '../../components/MealPicker/MealPicker';
import { useFoodDisplay } from '@/domain/food/hooks/useFoodDisplay';
import { useUnits } from '@/domain/settings/hooks/useUnits';
import {
  fiberField,
  gramsOf,
  scaleForGrams,
} from '@/domain/food/models/servings';
import {
  addPortions,
  amountOf,
  amountText,
  measureGrams,
  startingMeasure,
  type Measure,
} from '@/domain/food/models/measure';
import { servingLabelText } from '@/domain/food/models/portionText';
import {
  isFoodApiLogOn,
  logFoodApi,
  portionsText,
} from '@/domain/food/sources/foodApiLog';
import { useFoodSizes } from '../hooks/useFoodSizes';
import type { LogFoodStackParamList } from '../navigation';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

type Props = NativeStackScreenProps<LogFoodStackParamList, 'FoodDetail'>;

export default function FoodDetailScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const s = useStyles();
  const { meal: initialMeal, result: searched, pick, itemIndex } = route.params;
  // Sizes search left out: already here if the list fetched them, else on their way.
  const { food: sized, loading: sizesLoading } = useFoodSizes(searched);
  const insets = useSafeAreaInsets();
  const { addFoodEntry } = useFood();
  const { draft, addDraftItem, updateDraftItem, swapDraftItem, foodToAdd } =
    useSavedMeals();
  const [editing] = useState(() =>
    itemIndex === undefined ? undefined : draft?.items[itemIndex],
  );
  // A food picked for a meal may open on the amount of what it replaces.
  const result = useMemo(
    () => (pick && !editing ? foodToAdd(sized) : sized),
    [sized, pick, editing, foodToAdd],
  );
  const { showTiers, showTierNumber, showCalories, showMacros, showFiber } =
    useFoodDisplay();

  // Gram-sized foods are logged by amount; anything else ("1 bar") by servings.
  const baseGrams = gramsOf(result.servingLabel);
  const { units } = useUnits();
  const [measure, setMeasure] = useState<Measure | null>(() => {
    if (editing) return editing.measure ?? null;
    return baseGrams !== null
      ? startingMeasure(result, baseGrams, units)
      : null;
  });
  // Development only: the portions this food arrived with and the units the picker ended up offering.
  useEffect(() => {
    if (!isFoodApiLogOn()) return;
    logFoodApi(`Opened "${result.name}" (${result.source ?? 'logged'})`, [
      `from source: ${portionsText(result.portions)}`,
      `picker offers: ${measure ? portionsText(measure.portions) : `servings of ${result.servingLabel}`}`,
      `starts on: ${measure ? `${measure.quantity} ${measure.unit ?? 'g'}` : `${result.servings ?? 1} × ${result.servingLabel}`}`,
    ]);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Late sizes restart an untouched amount on "1 packet", else just join the choices. Done in
  // render (state, not a ref) so no frame shows the old units.
  const [touched, setTouched] = useState(false);
  const [settledFor, setSettledFor] = useState(result);
  if (settledFor !== result) {
    setSettledFor(result);
    if (measure && baseGrams !== null && result.portions?.length)
      setMeasure(
        touched
          ? addPortions(measure, result.portions)
          : startingMeasure(result, baseGrams, units),
      );
  }
  const changeMeasure = (next: Measure) => {
    setTouched(true);
    setMeasure(next);
  };
  const gramsValue = measure ? measureGrams(measure) : null;
  const [servings, setServings] = useState(result.servings ?? 1);
  const [servingLabel, setServingLabel] = useState(result.servingLabel);
  const [meal, setMeal] = useState(initialMeal);
  // A food with no processing data starts with no type chosen: we ask rather than guess.
  const [tier, setTier] = useState<Tier | null>(result.tier);
  const needsTier = showTiers && tier === null;
  const needsAmount = measure !== null && (gramsValue ?? 0) <= 0;
  const blocked = needsTier || needsAmount || sizesLoading;

  const shown = measure
    ? scaleForGrams(measure.per100, 100, gramsValue ?? 0)
    : {
        calories: result.calories * servings,
        protein: result.protein * servings,
        carbs: result.carbs * servings,
        fat: result.fat * servings,
        ...fiberField(
          result.fiber === undefined ? undefined : result.fiber * servings,
        ),
      };

  const add = () => {
    if (blocked) return;
    // With a measure: one serving of exactly the amount eaten. Otherwise as entered.
    const amount = measure
      ? amountOf(measure)
      : {
          servings,
          servingLabel: servingLabel.trim() || result.servingLabel,
          calories: result.calories,
          protein: result.protein,
          carbs: result.carbs,
          fat: result.fat,
          ...fiberField(result.fiber),
        };
    const food = {
      name: result.name,
      brand: result.brand,
      ...amount,
      // With food types hidden in Settings there's no picker, so an unknown type is stored as 1.
      tier: tier ?? 1,
      tierOverridden:
        !!editing?.tierOverridden ||
        (result.tier !== null && tier !== result.tier),
    };
    if (pick) {
      if (itemIndex === undefined) addDraftItem(food);
      else updateDraftItem(itemIndex, { ...editing!, ...food });
      // Back to the editor already open underneath, not a second copy of it.
      navigation.popTo('MealEditor');
      return;
    }
    addFoodEntry({ ...food, meal });
    // One screen back (the search, or the scanner), so more foods can be added.
    navigation.goBack();
  };

  const changeFood = () => {
    if (itemIndex === undefined) return;
    swapDraftItem(itemIndex);
    navigation.push('Search', {
      meal: initialMeal,
      pick: true,
      query: result.name,
    });
  };

  function buttonLabel() {
    if (editing && !needsAmount && !needsTier)
      return t('food.foodDetail.update');
    if (sizesLoading) return t('food.foodDetail.findingServingSizes');
    if (needsAmount) return t('food.foodDetail.enterAnAmountTo');
    if (needsTier) return t('food.foodDetail.chooseAFoodType');
    if (measure) {
      const amount = { amountText: amountText(measure) };
      return pick
        ? t('food.foodDetail.addAmountToAMeal', amount)
        : t('food.foodDetail.addTo', { ...amount, meal: mealWord(meal) });
    }
    return pick
      ? t('food.foodDetail.addToAMeal')
      : t('food.foodDetail.addTo2', { meal: mealWord(meal) });
  }

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <SheetNav
        title={t('food.foodDetail.details')}
        leftLabel={t('shared.action.back')}
        onLeftPress={() => navigation.goBack()}
        rightLabel={
          editing ? t('food.foodDetail.update') : t('shared.action.add')
        }
        onRightPress={blocked ? undefined : add}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 40,
        }}
        keyboardShouldPersistTaps='handled'
      >
        <View style={s.head}>
          <Text style={s.name} accessibilityRole='header'>
            {result.name}
          </Text>
          {result.brand || result.detail ? (
            <Text style={s.brand}>{result.brand ?? result.detail}</Text>
          ) : null}
          {editing ? (
            <View style={s.editing}>
              {editing.pastedLine ? (
                <Text style={[s.brand, { flex: 1 }]}>
                  {t('food.mealEditor.pastedLine', {
                    line: editing.pastedLine,
                  })}
                </Text>
              ) : null}
              <Pressable
                accessibilityRole='button'
                onPress={changeFood}
                hitSlop={10}
              >
                <Text style={s.change}>{t('food.foodDetail.changeFood')}</Text>
              </Pressable>
            </View>
          ) : null}
        </View>

        {showCalories || showMacros ? (
          <View style={s.calCard}>
            {showCalories ? (
              <View>
                <Text style={s.calBig}>
                  {sizesLoading
                    ? '–'
                    : formatNumber(Math.round(shown.calories))}
                </Text>
                <Text style={s.calLabel}>{t('food.foodDetail.calories')}</Text>
              </View>
            ) : null}
            {showMacros ? (
              <View style={s.macroMini}>
                <MacroMini
                  value={sizesLoading ? null : shown.protein}
                  label={t('food.foodDetail.protein')}
                />
                <MacroMini
                  value={sizesLoading ? null : shown.carbs}
                  label={t('food.foodDetail.carbs')}
                />
                <MacroMini
                  value={sizesLoading ? null : shown.fat}
                  label={t('food.foodDetail.fat')}
                />
                {showFiber ? (
                  <MacroMini
                    // A dash when this food has no fiber figure: unknown, not zero.
                    value={sizesLoading ? null : (shown.fiber ?? null)}
                    label={t('food.foodDetail.fiber')}
                  />
                ) : null}
              </View>
            ) : null}
          </View>
        ) : null}

        <GroupLabel>{t('food.foodDetail.portion')}</GroupLabel>
        {sizesLoading && (
          <Group>
            <View style={s.row} accessibilityLiveRegion='polite'>
              <ActivityIndicator size='small' color={colors.ink3} />
              <Text style={s.loadingText}>
                {t('food.foodDetail.findingServingSizes')}
              </Text>
            </View>
          </Group>
        )}
        {!sizesLoading && measure && (
          <MeasurePicker
            // A fresh picker once the sizes arrive, so its typed amount follows the new start.
            key={result === searched ? 'searched' : 'with-sizes'}
            measure={measure}
            onChange={changeMeasure}
          />
        )}
        {!sizesLoading && !measure && (
          <Group>
            <View style={s.row}>
              <Text style={s.rowTitle}>{t('food.foodDetail.servingSize')}</Text>
              <TextInput
                value={servingLabel}
                onChangeText={setServingLabel}
                accessibilityLabel={t('food.foodDetail.servingSize')}
                placeholder={servingLabelText(result.servingLabel)}
                placeholderTextColor={colors.ink3}
                style={s.rowInput}
              />
            </View>
            <View style={s.row}>
              <Text style={[s.rowTitle, { flex: 1 }]}>
                {t('food.foodDetail.servings')}
              </Text>
              <ServingsStepper value={servings} onChange={setServings} />
            </View>
          </Group>
        )}

        {pick ? null : (
          <>
            <GroupLabel>{t('food.foodDetail.meal')}</GroupLabel>
            <View style={s.card}>
              <MealPicker
                value={meal}
                onChange={setMeal}
                options={Meals.OPTIONS}
              />
            </View>
          </>
        )}

        {showTiers ? (
          <>
            <FoodTypeLabel />
            <View style={s.card}>
              <TierPicker
                value={tier}
                onChange={setTier}
                suggested={editing ? undefined : result.tier}
                suggestedBy={result.source}
                showNumber={showTierNumber}
              />
            </View>
          </>
        ) : null}

        <View style={s.action}>
          <BigButton label={buttonLabel()} onPress={add} disabled={blocked} />
        </View>
      </ScrollView>
    </View>
  );
}

function MacroMini({ value, label }: { value: number | null; label: string }) {
  const s = useStyles();
  return (
    <View>
      <Text style={s.macroVal}>
        {value === null ? '–' : `${Math.round(value)}g`}
      </Text>
      <Text style={s.macroLabel}>{label}</Text>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    head: { paddingVertical: space.md },
    loadingText: { ...typography.meta, flex: 1 },
    name: {
      fontFamily: font.display,
      fontSize: 21,
      color: colors.ink,
      lineHeight: 26,
    },
    brand: { ...typography.meta, marginTop: 3 },
    editing: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'flex-end',
      gap: space.md,
    },
    change: { fontFamily: font.semibold, fontSize: 13.5, color: colors.coral },
    calCard: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: space.md + 1,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
    },
    calBig: { fontFamily: font.displayMedium, fontSize: 32, color: colors.ink },
    calLabel: typography.caption,
    macroMini: { flexDirection: 'row', gap: space.lg },
    macroVal: {
      fontFamily: font.bold,
      fontSize: 13.5,
      color: colors.ink,
      textAlign: 'center',
    },
    macroLabel: { ...typography.small, textAlign: 'center' },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 13,
      paddingVertical: space.md,
      gap: space.sm,
    },
    rowTitle: typography.rowTitle,
    rowInput: {
      flex: 1,
      fontFamily: font.body,
      fontSize: 13.5,
      color: colors.ink2,
      padding: 0,
      textAlign: 'right',
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: space.md + 1,
    },
    action: { marginTop: space.lg },
  }),
);
