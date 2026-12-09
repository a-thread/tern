import React, { useState } from 'react';
import {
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
import { Group, GroupLabel, SheetNav } from '@shared/components/ui';
import type { RootStackParamList } from '../../navigation/types';
import { Meals } from '../../domain/food/models/meals';
import { Meal, type Tier } from '../../domain/food/models/foodEntry';
import { useFood } from '../../domain/food/FoodContext';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { TierPicker } from '../components/TierPicker/TierPicker';
import { FoodTypeLabel } from '../components/FoodTypeLabel/FoodTypeLabel';
import { MealPicker } from '../components/MealPicker/MealPicker';
import { MeasurePicker } from '../components/MeasurePicker/MeasurePicker';
import { ServingsStepper } from '../components/ServingsStepper/ServingsStepper';
import { useFoodDisplay } from '../../domain/food/hooks/useFoodDisplay';
import { servingsText } from '../../domain/food/models/servings';
import {
  amountOf,
  withTypedUnits,
  type Measure,
} from '../../domain/food/models/measure';
import { servingLabelText } from '../../domain/food/models/portionText';
import { confirm } from '@shared/utils/confirm';
import { t } from '@shared/i18n/i18n';

type Props = NativeStackScreenProps<RootStackParamList, 'EditFood'>;

export default function EditFoodEntryScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const s = useStyles();
  const { entryId } = route.params;
  const insets = useSafeAreaInsets();
  const { foodLog, plannedLog, updateFoodEntry, removeFoodEntry } = useFood();
  const { isToday } = useViewedDay();
  const entry = [...foodLog, ...plannedLog].find((f) => f.id === entryId);
  const { showTiers, showTierNumber, showCalories } = useFoodDisplay();

  // Entries logged by amount keep how they were measured, so they edit in the same unit.
  // Entries logged before oz and lb (and fl oz and ml for drinks) existed get them too.
  const [measure, setMeasure] = useState<Measure | undefined>(
    () => entry?.measure && withTypedUnits(entry.measure, entry.name),
  );
  const [servings, setServings] = useState(entry?.servings ?? 1);
  const [servingLabel, setServingLabel] = useState(entry?.servingLabel ?? '');
  const [meal, setMeal] = useState<Meal>(entry?.meal ?? Meal.Breakfast);
  const [tier, setTier] = useState<Tier>(entry?.tier ?? 1);

  if (!entry) {
    // The entry was removed (e.g. from another session) while this screen was open.
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.paper,
          paddingTop: insets.top,
        }}
      >
        <SheetNav
          title={t('food.editFoodEntry.food')}
          leftLabel={t('shared.action.close')}
          onLeftPress={() => navigation.goBack()}
        />
        <Text style={s.gone}>{t('food.editFoodEntry.thisItemIsNo')}</Text>
      </View>
    );
  }

  const amountText = measure ? amountOf(measure) : null;
  const needsAmount = amountText !== null && amountText.measure.quantity <= 0;

  const save = () => {
    if (needsAmount) return;
    updateFoodEntry(entry.id, {
      ...(amountText ?? {
        servings,
        servingLabel: servingLabel.trim() || entry.servingLabel,
      }),
      meal,
      tier,
      tierOverridden: tier !== entry.tier || entry.tierOverridden,
    });
    navigation.goBack();
  };

  const confirmDelete = () => {
    confirm({
      title: t('food.editFoodEntry.removeFood'),
      message: isToday
        ? t('food.editFoodEntry.removeFromTodaysLog', { name: entry.name })
        : t('food.editFoodEntry.removeFromYesterdaysLog', { name: entry.name }),
      action: t('shared.action.remove'),
      onConfirm: () => {
        removeFoodEntry(entry.id);
        navigation.goBack();
      },
    });
  };

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <SheetNav
        title={t('food.editFoodEntry.editFood')}
        leftLabel={t('shared.action.cancel')}
        onLeftPress={() => navigation.goBack()}
        rightLabel={t('shared.action.save')}
        onRightPress={needsAmount ? undefined : save}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 40,
        }}
        keyboardShouldPersistTaps='handled'
      >
        <View style={s.head}>
          <Text style={s.name}>{entry.name}</Text>
          {entry.brand ? <Text style={s.brand}>{entry.brand}</Text> : null}
        </View>

        {showCalories ? (
          <View style={s.calCard}>
            <Text style={s.calBig}>
              {amountText
                ? Math.round(amountText.calories)
                : Math.round(entry.calories * servings)}
            </Text>
            <Text style={s.calLabel}>
              {amountText
                ? t('food.editFoodEntry.caloriesIn', {
                    servingLabel: amountText.servingLabel,
                  })
                : t('food.editFoodEntry.caloriesIn2', {
                    servingsText: servingsText(
                      servings,
                      servingLabel || entry.servingLabel,
                    ),
                  })}
            </Text>
          </View>
        ) : null}

        <GroupLabel>{t('food.editFoodEntry.portion')}</GroupLabel>
        {measure ? (
          <MeasurePicker measure={measure} onChange={setMeasure} />
        ) : (
          <Group>
            <View style={s.row}>
              <Text style={s.rowTitle}>
                {t('food.editFoodEntry.servingSize')}
              </Text>
              <TextInput
                value={servingLabel}
                onChangeText={setServingLabel}
                placeholder={servingLabelText(entry.servingLabel)}
                placeholderTextColor={colors.ink3}
                style={s.rowInput}
              />
            </View>
            <View style={s.row}>
              <Text style={[s.rowTitle, { flex: 1 }]}>
                {t('food.editFoodEntry.servings')}
              </Text>
              <ServingsStepper value={servings} onChange={setServings} />
            </View>
          </Group>
        )}

        <GroupLabel>{t('food.editFoodEntry.meal')}</GroupLabel>
        <View style={s.card}>
          <MealPicker value={meal} onChange={setMeal} options={Meals.OPTIONS} />
        </View>

        {showTiers ? (
          <>
            <FoodTypeLabel />
            <View style={s.card}>
              <TierPicker
                value={tier}
                onChange={setTier}
                showNumber={showTierNumber}
              />
            </View>
          </>
        ) : null}

        <Pressable
          style={[s.bigBtn, needsAmount && { opacity: 0.45 }]}
          onPress={save}
          disabled={needsAmount}
        >
          <Text style={s.bigBtnText}>
            {t('food.editFoodEntry.saveChanges')}
          </Text>
        </Pressable>
        <Pressable style={s.deleteBtn} onPress={confirmDelete}>
          <Text style={s.deleteText}>
            {t('food.editFoodEntry.removeFromLog')}
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    gone: {
      fontFamily: font.body,
      fontSize: 13,
      color: colors.ink2,
      textAlign: 'center',
      marginTop: space.xl,
      paddingHorizontal: space.lg,
    },
    head: { paddingVertical: space.md },
    name: {
      fontFamily: font.display,
      fontSize: 21,
      color: colors.ink,
      lineHeight: 26,
    },
    brand: { ...typography.meta, marginTop: 3 },
    calCard: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: space.md + 1,
    },
    calBig: { fontFamily: font.displayMedium, fontSize: 32, color: colors.ink },
    calLabel: { ...typography.caption, marginTop: 2 },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 13,
      paddingVertical: 12,
      gap: 8,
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
    bigBtn: {
      backgroundColor: colors.coralFill,
      borderRadius: radius.lg - 1,
      paddingVertical: 13,
      alignItems: 'center',
      marginTop: space.lg,
    },
    bigBtnText: {
      fontFamily: font.bold,
      fontSize: 14.5,
      color: colors.onAction,
    },
    deleteBtn: { alignItems: 'center', paddingVertical: 13, marginTop: 4 },
    deleteText: {
      fontFamily: font.semibold,
      fontSize: 13.5,
      color: colors.danger,
    },
  }),
);
