import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import {
  Group,
  GroupLabel,
  SheetNav,
  Stepper,
  Icon,
} from '@shared/components/ui';
import { TextField } from '../../components/TextField/TextField';
import { MealServingsRow } from '../../components/MealServingsRow/MealServingsRow';
import { useToast } from '@shared/state/ToastContext';
import { TierDot } from '@shared/components/TierDot';
import { useFoodDisplay } from '@/domain/food/hooks/useFoodDisplay';
import { useSavedMeals } from '@/domain/saved-meals/SavedMealsContext';
import {
  isDraftDirty,
  scaledTotals,
} from '@/domain/saved-meals/models/mealDraft';
import { SavedMealLimits } from '@/domain/saved-meals/models/savedMeals';
import { Servings } from '@/domain/food/models/servings';
import { quantityText } from '@/domain/food/models/measure';
import type { LogFoodStackParamList } from '../navigation';
import { Meal } from '@/domain/food/models/foodEntry';
import { confirm } from '@shared/utils/confirm';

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
  } = useSavedMeals();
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
          title='Meal'
          leftLabel='Back'
          onLeftPress={() => navigation.goBack()}
        />
        <Text style={s.gone}>There is no meal open.</Text>
      </View>
    );
  }

  const isNew = draft.id === null;
  const totals = scaledTotals(draft.items, 1);
  const atLimit = draft.items.length >= SavedMealLimits.MAX_ITEMS;

  const cancel = () => {
    const close = () => {
      discardDraft();
      navigation.goBack();
    };
    if (!isDraftDirty(draft)) return close();
    confirm({
      title: 'Discard changes?',
      message: isNew
        ? 'This meal has not been saved.'
        : 'Your changes to this meal will be lost.',
      action: 'Discard',
      cancel: 'Keep editing',
      onConfirm: close,
    });
  };

  const save = () => {
    const result = commitDraft();
    if (!result.ok) return setError(result.error);
    toast.show(
      result.created
        ? `Saved “${result.meal.name}”`
        : `Updated “${result.meal.name}”`,
    );
    navigation.goBack();
  };

  const addFood = () => {
    // Uses the same search as logging, but chosen foods go into this meal.
    navigation.push('Search', { meal: Meal.Breakfast, pick: true });
  };

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <SheetNav
        title={isNew ? 'New meal' : 'Edit meal'}
        leftLabel='Cancel'
        onLeftPress={cancel}
        rightLabel='Save'
        onRightPress={save}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 40,
        }}
        keyboardShouldPersistTaps='handled'
      >
        <GroupLabel>Name</GroupLabel>
        <TextField
          value={draft.name}
          onChangeText={(v) => {
            setDraftName(v);
            setError(null);
          }}
          placeholder='e.g. Post-run snack'
          maxLength={SavedMealLimits.MAX_NAME_LENGTH}
          autoFocus={isNew}
          accessibilityLabel='Meal name'
          error={error}
        />

        <View style={{ marginTop: space.md }}>
          <MealServingsRow value={draft.servings} onChange={setDraftServings} />
        </View>

        <GroupLabel>
          {`${draft.items.length} ${draft.items.length === 1 ? 'food' : 'foods'}${showCalories ? ` · ${Math.round(totals.calories)} cal` : ''}`}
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
              <View style={{ flex: 1 }}>
                <Text style={s.name}>{item.name}</Text>
                <Text style={s.sub}>
                  {item.servingLabel}
                  {showCalories
                    ? ` · ${Math.round(item.calories * item.servings)} cal`
                    : ''}
                </Text>
              </View>
              <Stepper
                value={
                  item.measure
                    ? quantityText(item.measure)
                    : `${item.servings}×`
                }
                onDecrement={() => stepDraftItem(i, -Servings.STEP)}
                onIncrement={() => stepDraftItem(i, Servings.STEP)}
                decrementLabel={`Less ${item.name}`}
                incrementLabel={`More ${item.name}`}
                valueMinWidth={32}
                compact
              />
              <Pressable
                onPress={() => removeDraftItem(i)}
                hitSlop={10}
                accessibilityLabel={`Remove ${item.name}`}
              >
                <Text style={s.remove}>✕</Text>
              </Pressable>
            </View>
          ))}
          <Pressable
            style={s.row}
            android_ripple={{ color: colors.coralTint }}
            onPress={addFood}
            disabled={atLimit}
          >
            <Icon name='plus' size={15} color={colors.coral} />
            <Text style={[s.name, { color: colors.coral }]}>
              {atLimit
                ? `Up to ${SavedMealLimits.MAX_ITEMS} foods`
                : 'Add food'}
            </Text>
          </Pressable>
        </Group>

        <Pressable style={s.bigBtn} onPress={save}>
          <Text style={s.bigBtnText}>Save meal</Text>
        </Pressable>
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
    remove: { fontSize: 13, color: colors.ink3, paddingHorizontal: 2 },
    bigBtn: {
      backgroundColor: colors.coralFill,
      borderRadius: radius.lg,
      paddingVertical: 14,
      alignItems: 'center',
      marginTop: space.lg,
    },
    bigBtnText: { fontFamily: font.bold, fontSize: 15, color: colors.onAction },
    gone: {
      fontFamily: font.body,
      fontSize: 13.5,
      color: colors.ink2,
      textAlign: 'center',
      padding: space.xl,
    },
  }),
);
