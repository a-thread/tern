import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { font, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import {
  BigButton,
  Group,
  GroupLabel,
  SheetNav,
  Stepper,
  Icon,
} from '@shared/components/ui';
import { AddRow } from '../../components/AddRow/AddRow';
import { TextField } from '../../components/TextField/TextField';
import { MealServingsRow } from '../../components/MealServingsRow/MealServingsRow';
import { TierDot } from '@shared/components/TierDot/TierDot';
import { useFoodDisplay } from '@/domain/food/hooks/useFoodDisplay';
import { useSavedMeals } from '@/domain/saved-meals/SavedMealsContext';
import {
  canPasteInto,
  isDraftDirty,
  itemAsFood,
  scaledTotals,
  type UnreadLine,
} from '@/domain/saved-meals/models/mealDraft';
import { SavedMealLimits } from '@/domain/saved-meals/models/savedMeals';
import { Servings } from '@/domain/food/models/servings';
import { quantityText } from '@/domain/food/models/measure';
import { servingLabelText } from '@/domain/food/models/portionText';
import type { LogFoodStackParamList } from '../navigation';
import { LinesToCheck } from './components/LinesToCheck/LinesToCheck';
import { Meal } from '@/domain/food/models/foodEntry';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';
import { useDiscardGuard } from './hooks/useDiscardGuard';
import { useSaveDraft } from './hooks/useSaveDraft';

type Props = NativeStackScreenProps<LogFoodStackParamList, 'MealEditor'>;

// Foods are picked for the meal being built, so the meal of day goes unused.
const PICK = { meal: Meal.Breakfast, pick: true };

/** Adds foods through search in "pick" mode. Nothing is saved until Save. */
export default function MealEditorScreen({ navigation }: Props) {
  const { colors, tierColors } = useTheme();
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const { showTiers, showTierNumber, showCalories } = useFoodDisplay();
  const {
    draft,
    setDraftName,
    setDraftServings,
    stepDraftItem,
    removeDraftItem,
    discardDraft,
    fixLine,
  } = useSavedMeals();
  const { leaveSaved } = useDiscardGuard(navigation);
  const { save, error, clearError } = useSaveDraft(leaveSaved);

  if (!draft) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.paper,
          paddingTop: insets.top,
        }}
      >
        <SheetNav
          title={t('food.mealEditor.meal')}
          leftLabel={t('shared.action.back')}
          onLeftPress={() => navigation.goBack()}
        />
        <Text style={s.gone}>{t('food.mealEditor.thereIsNoMeal')}</Text>
      </View>
    );
  }

  const isNew = draft.id === null;
  const totals = scaledTotals(draft.items, 1);
  const atLimit = draft.items.length >= SavedMealLimits.MAX_ITEMS;

  const foodsLabel = () => {
    const count = draft.items.length;
    if (!count) return t('food.mealEditor.foodsHeading');
    if (!showCalories) return t('food.mealEditor.foods', { count });
    return t('food.mealEditor.foodsCal', {
      count,
      calories: formatNumber(Math.round(totals.calories)),
    });
  };

  const amountLine = (item: (typeof draft.items)[number]) => {
    const label = servingLabelText(item.servingLabel);
    if (!showCalories) return label;
    const calories = formatNumber(Math.round(item.calories * item.servings));
    return label + t('food.mealEditor.cal', { calories });
  };

  const cancel = () => {
    // A changed draft is kept until the guard's question is answered.
    if (!isDraftDirty(draft)) discardDraft();
    navigation.goBack();
  };

  // A line that found a food opens it, to set the amount or type; others are searched for.
  const fix = (line: UnreadLine) => {
    fixLine(line);
    if (line.result)
      navigation.push('FoodDetail', { ...PICK, result: line.result });
    else navigation.push('Search', { ...PICK, query: line.query });
  };

  const editItem = (index: number) => {
    fixLine(null);
    navigation.push('FoodDetail', {
      ...PICK,
      result: itemAsFood(draft.items[index]),
      itemIndex: index,
    });
  };

  const addFood = () => {
    fixLine(null);
    // Uses the same search as logging, but chosen foods go into this meal.
    navigation.push('Search', PICK);
  };

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <SheetNav
        title={
          isNew ? t('food.mealEditor.newMeal') : t('food.mealEditor.editMeal')
        }
        leftLabel={t('shared.action.cancel')}
        onLeftPress={cancel}
        rightLabel={t('shared.action.save')}
        onRightPress={save}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 40,
        }}
        keyboardShouldPersistTaps='handled'
      >
        {canPasteInto(draft) ? (
          <View style={s.paste}>
            <Group>
              <AddRow
                label={t('food.mealEditor.pasteRecipe')}
                onPress={() => navigation.push('PasteRecipe')}
              />
            </Group>
          </View>
        ) : null}

        <GroupLabel>{t('food.mealEditor.name')}</GroupLabel>
        <TextField
          value={draft.name}
          onChangeText={(v) => {
            setDraftName(v);
            clearError();
          }}
          placeholder={t('food.mealEditor.eGPostRun')}
          maxLength={SavedMealLimits.MAX_NAME_LENGTH}
          autoFocus={isNew && !draft.unread}
          accessibilityLabel={t('food.mealEditor.mealName')}
          error={error}
        />

        <View style={{ marginTop: space.md }}>
          <MealServingsRow value={draft.servings} onChange={setDraftServings} />
          {draft.servingsUnread ? (
            <Text style={s.check}>{t('food.mealEditor.checkServings')}</Text>
          ) : null}
        </View>

        <LinesToCheck onFix={fix} />

        <GroupLabel>{foodsLabel()}</GroupLabel>
        <Group>
          {draft.items.map((item, i) => (
            <View key={`${item.name}-${i}`} style={s.row}>
              {showTiers ? (
                <TierDot
                  tier={item.tier}
                  color={tierColors[item.tier]}
                  showNumber={showTierNumber}
                />
              ) : null}
              <Pressable
                accessibilityRole='button'
                // A label replaces the row's text, so it says all of it.
                accessibilityLabel={[
                  t('food.mealEditor.edit', { name: item.name }),
                  amountLine(item),
                  item.pastedLine,
                ]
                  .filter(Boolean)
                  .join(', ')}
                style={{ flex: 1 }}
                onPress={() => editItem(i)}
              >
                <Text style={s.name}>
                  {item.name}
                  <Text style={s.open}> ›</Text>
                </Text>
                <Text style={s.sub}>{amountLine(item)}</Text>
                {item.pastedLine ? (
                  <Text style={s.sub}>
                    {t('food.mealEditor.pastedLine', { line: item.pastedLine })}
                  </Text>
                ) : null}
              </Pressable>
              <Stepper
                value={
                  item.measure
                    ? quantityText(item.measure)
                    : `${item.servings}×`
                }
                onDecrement={() => stepDraftItem(i, -Servings.STEP)}
                onIncrement={() => stepDraftItem(i, Servings.STEP)}
                decrementLabel={t('food.mealEditor.less', { name: item.name })}
                incrementLabel={t('food.mealEditor.more', { name: item.name })}
                valueMinWidth={32}
                compact
              />
              <Pressable
                accessibilityRole='button'
                onPress={() => removeDraftItem(i)}
                hitSlop={10}
                accessibilityLabel={t('food.mealEditor.remove', {
                  name: item.name,
                })}
              >
                <Text style={s.remove}>✕</Text>
              </Pressable>
            </View>
          ))}
          <Pressable
            accessibilityRole='button'
            style={s.row}
            android_ripple={{ color: colors.coralTint }}
            onPress={addFood}
            disabled={atLimit}
          >
            <Icon name='plus' size={15} color={colors.coral} />
            <Text style={[s.name, { color: colors.coral }]}>
              {atLimit
                ? t('food.mealEditor.upToFoods', {
                    maxItems: SavedMealLimits.MAX_ITEMS,
                  })
                : t('food.mealEditor.addFood')}
            </Text>
          </Pressable>
        </Group>

        <View style={s.action}>
          <BigButton label={t('food.mealEditor.saveMeal')} onPress={save} />
        </View>
      </ScrollView>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 13,
      paddingVertical: 11,
    },
    name: typography.rowTitle,
    sub: { ...typography.small, marginTop: 1 },
    open: { color: colors.ink3 },
    paste: { marginTop: space.sm },
    remove: { fontSize: 13, color: colors.ink3, paddingHorizontal: 2 },
    action: { marginTop: space.lg },
    check: { ...typography.meta, color: colors.coral, marginTop: space.xs },
    gone: {
      fontFamily: font.body,
      fontSize: 13.5,
      color: colors.ink2,
      textAlign: 'center',
      padding: space.xl,
    },
  }),
);
