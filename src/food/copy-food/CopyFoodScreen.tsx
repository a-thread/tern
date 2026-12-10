import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Group, GroupLabel, Icon, SheetNav } from '@shared/components/ui';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { PlanAhead } from '@shared/models/planAhead';
import { useToast } from '@shared/state/ToastContext';
import { formatLongDate, formatShortDate } from '@shared/utils/date';
import type { RootStackParamList } from '@/navigation/types';
import { useFood } from '@/domain/food/FoodContext';
import { Meals, mealWord } from '@/domain/food/models/meals';
import type { Meal } from '@/domain/food/models/foodEntry';
import { MealPicker } from '../components/MealPicker/MealPicker';
import { copyButtonText } from './utils/copyButtonText';
import { copySource, copyTargets } from './utils/copyTargets';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

type Props = NativeStackScreenProps<RootStackParamList, 'CopyFood'>;

/** Copies the viewed day's food (or one meal) into the plan for each day ticked. */
export default function CopyFoodScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const meal = route.params?.meal;
  const { day, today, editable, planning, setDay } = useViewedDay();
  const { foodLog, plannedLog, copyToDays } = useFood();
  const entries = copySource(foodLog, plannedLog, editable || planning, meal);
  const [picked, setPicked] = useState<string[]>([]);
  const [toMeal, setToMeal] = useState(meal);
  // Into another meal, the day being copied from can take it too.
  const intoOtherMeal = meal !== undefined && toMeal !== meal;

  const pickMeal = (next: Meal) => {
    setToMeal(next);
    if (next === meal) setPicked((prev) => prev.filter((d) => d !== day));
  };

  const toggle = (target: string) =>
    setPicked((prev) =>
      prev.includes(target)
        ? prev.filter((d) => d !== target)
        : [...prev, target],
    );

  const copy = () => {
    const copied = copyToDays(entries, [...picked].sort(), toMeal);
    if (!copied.length) return;
    // One day can be shown straight away; several just say how many.
    if (copied.length === 1)
      toast.show(
        t('food.copyFood.copied', { day: formatShortDate(copied[0]) }),
        {
          label: t('food.copyFood.show'),
          onPress: () => setDay(copied[0]),
        },
      );
    else
      toast.show(
        t('food.copyFood.copiedDays', {
          count: copied.length,
          days: formatNumber(copied.length),
        }),
      );
    navigation.goBack();
  };

  const ready = picked.length > 0 && entries.length > 0;
  const what = meal !== undefined ? mealWord(meal) : null;
  const buttonText = copyButtonText({ meal, toMeal, days: [...picked].sort() });

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      {/* The button at the bottom copies, so the bar only names what's being copied. */}
      <SheetNav
        title={
          what
            ? t('food.copyFood.whatMeal', { meal: what })
            : t('food.copyFood.whatDay', { day: formatShortDate(day) })
        }
        leftLabel={t('shared.action.cancel')}
        onLeftPress={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 40,
        }}
      >
        {meal !== undefined && toMeal !== undefined ? (
          <>
            <GroupLabel>{t('food.copyFood.into')}</GroupLabel>
            <View style={s.card}>
              <MealPicker
                value={toMeal}
                onChange={pickMeal}
                options={Meals.OPTIONS}
              />
            </View>
          </>
        ) : null}
        <Text style={s.hint}>{t('food.copyFood.hint')}</Text>
        <Group>
          {copyTargets(day, today, PlanAhead.DAYS, intoOtherMeal).map(
            (target) => {
              const on = picked.includes(target);
              return (
                <Pressable
                  key={target}
                  style={s.row}
                  android_ripple={{ color: colors.doveTint }}
                  onPress={() => toggle(target)}
                  accessibilityRole='checkbox'
                  accessibilityState={{ checked: on }}
                >
                  <Text style={s.day}>
                    {target === today
                      ? t('date.today')
                      : formatLongDate(target)}
                  </Text>
                  <Icon
                    name={on ? 'check-circle' : 'circle-outline'}
                    size={20}
                    color={on ? colors.coral : colors.dove}
                  />
                </Pressable>
              );
            },
          )}
        </Group>
      </ScrollView>

      {/* Pinned, since the list of days runs longer than the screen. */}
      <View style={[s.footer, { paddingBottom: insets.bottom + space.md }]}>
        <Pressable
          style={[s.bigBtn, !ready && { opacity: 0.45 }]}
          onPress={copy}
          disabled={!ready}
          accessibilityRole='button'
        >
          <Text style={s.bigBtnText}>{buttonText}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: space.md + 1,
    },
    hint: {
      ...typography.meta,
      marginTop: space.md,
      marginBottom: space.sm,
      marginHorizontal: 2,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 13,
      paddingVertical: 12,
    },
    day: { ...typography.rowTitle, flex: 1 },
    footer: {
      paddingHorizontal: space.lg,
      paddingTop: space.sm,
      backgroundColor: colors.paper,
    },
    bigBtn: {
      backgroundColor: colors.coralFill,
      borderRadius: radius.lg - 1,
      paddingVertical: 13,
      alignItems: 'center',
    },
    bigBtnText: {
      fontFamily: font.bold,
      fontSize: 14.5,
      color: colors.onAction,
    },
  }),
);
