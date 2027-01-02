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
import { TextField } from '../../components/TextField/TextField';
import { MealServingsRow } from '../../components/MealServingsRow/MealServingsRow';
import { useToast } from '@shared/state/ToastContext';
import { TierDot } from '@shared/components/TierDot/TierDot';
import { useFoodDisplay } from '@/domain/food/hooks/useFoodDisplay';
import { useSavedMeals } from '@/domain/saved-meals/SavedMealsContext';
import {
  isDraftDirty,
  itemAsFood,
  scaledTotals,
} from '@/domain/saved-meals/models/mealDraft';
import { SavedMealLimits } from '@/domain/saved-meals/models/savedMeals';
import { Servings } from '@/domain/food/models/servings';
import { quantityText } from '@/domain/food/models/measure';
import { servingLabelText } from '@/domain/food/models/portionText';
import type { LogFoodStackParamList } from '../navigation';
import { Meal } from '@/domain/food/models/foodEntry';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';
import { useDiscardGuard } from './hooks/useDiscardGuard';

type Props = NativeStackScreenProps<LogFoodStackParamList, 'MealEditor'>;

/** Adds foods through search in "pick" mode. Nothing is saved until Save. */
export default function MealEditorScreen({ navigation }: Props) {
  const { colors, tierColors } = useTheme();
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { showTiers, showTierNumber, showCalories } = useFoodDisplay();
  const {
    draft,
    setDraftName,
    setDraftServings,
    stepDraftItem,
    removeDraftItem,
    discardDraft,
    commitDraft,
    fixLine,
  } = useSavedMeals();
  const { leaveSaved } = useDiscardGuard(navigation);
  const [error, setError] = React.useState<string | null>(null);
  // Foods are added from the search screen, so a "no foods" error is cleared when they arrive.
  const itemCount = draft?.items.length ?? 0;
  React.useEffect(() => setError(null), [itemCount]);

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

  const save = () => {
    const result = commitDraft();
    if (!result.ok) return setError(result.error);
    toast.show(
      result.created
        ? t('food.mealEditor.saved', { name: result.meal.name })
        : t('food.mealEditor.updated', { name: result.meal.name }),
    );
    leaveSaved();
  };

  const editItem = (index: number) => {
    fixLine(null);
    navigation.push('FoodDetail', {
      meal: Meal.Breakfast,
      pick: true,
      result: itemAsFood(draft.items[index]),
      itemIndex: index,
    });
  };

  const addFood = () => {
    fixLine(null);
    // Uses the same search as logging, but chosen foods go into this meal.
    navigation.push('Search', { meal: Meal.Breakfast, pick: true });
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
        <GroupLabel>{t('food.mealEditor.name')}</GroupLabel>
        <TextField
          value={draft.name}
          onChangeText={(v) => {
            setDraftName(v);
            setError(null);
          }}
          placeholder={t('food.mealEditor.eGPostRun')}
          maxLength={SavedMealLimits.MAX_NAME_LENGTH}
          autoFocus={isNew}
          accessibilityLabel={t('food.mealEditor.mealName')}
          error={error}
        />

        <View style={{ marginTop: space.md }}>
          <MealServingsRow value={draft.servings} onChange={setDraftServings} />
        </View>

        <GroupLabel>
          {showCalories
            ? t('food.mealEditor.foodsCal', {
                count: draft.items.length,
                calories: formatNumber(Math.round(totals.calories)),
              })
            : t('food.mealEditor.foods', { count: draft.items.length })}
        </GroupLabel>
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
                ].join(', ')}
                style={{ flex: 1 }}
                onPress={() => editItem(i)}
              >
                <Text style={s.name}>
                  {item.name}
                  <Text style={s.open}> ›</Text>
                </Text>
                <Text style={s.sub}>{amountLine(item)}</Text>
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
    remove: { fontSize: 13, color: colors.ink3, paddingHorizontal: 2 },
    action: { marginTop: space.lg },
    gone: {
      fontFamily: font.body,
      fontSize: 13.5,
      color: colors.ink2,
      textAlign: 'center',
      padding: space.xl,
    },
  }),
);
