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
import { mealWord } from '@/domain/food/models/meals';
import { copySource, copyTargets } from './utils/copyTargets';
import { t } from '@shared/i18n/i18n';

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

  const toggle = (target: string) =>
    setPicked((prev) =>
      prev.includes(target)
        ? prev.filter((d) => d !== target)
        : [...prev, target],
    );

  const copy = () => {
    const days = [...picked].sort();
    const copied = copyToDays(entries, days);
    if (!copied) return;
    // One day can be shown straight away; several just say how many.
    if (copied === 1)
      toast.show(t('food.copyFood.copied', { day: formatShortDate(days[0]) }), {
        label: t('food.copyFood.show'),
        onPress: () => setDay(days[0]),
      });
    else toast.show(t('food.copyFood.copiedDays', { count: copied }));
    navigation.goBack();
  };

  const ready = picked.length > 0 && entries.length > 0;
  const what = meal !== undefined ? mealWord(meal) : null;
  const buttonText = !picked.length
    ? t('food.copyFood.pickADay')
    : picked.length === 1
      ? what
        ? t('food.copyFood.copyMealTo', {
            meal: what,
            day: formatShortDate(picked[0]),
          })
        : t('food.copyFood.copyTo', { day: formatShortDate(picked[0]) })
      : what
        ? t('food.copyFood.copyMealToDays', {
            meal: what,
            count: picked.length,
          })
        : t('food.copyFood.copyToDays', { count: picked.length });

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <SheetNav
        title={t('food.copyFood.title')}
        leftLabel={t('shared.action.cancel')}
        onLeftPress={() => navigation.goBack()}
        rightLabel={t('food.copyFood.copy')}
        onRightPress={copy}
        rightDisabled={!picked.length || !entries.length}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 40,
        }}
      >
        <View style={s.head}>
          <Text style={s.title}>
            {meal !== undefined
              ? t('food.copyFood.whatMeal', { meal: mealWord(meal) })
              : t('food.copyFood.whatDay', { day: formatShortDate(day) })}
          </Text>
          <Text style={s.hint}>{t('food.copyFood.hint')}</Text>
        </View>

        <GroupLabel>{t('food.copyFood.days')}</GroupLabel>
        <Group>
          {copyTargets(day, today, PlanAhead.DAYS).map((target) => {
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
                  {target === today ? t('date.today') : formatLongDate(target)}
                </Text>
                <Icon
                  name={on ? 'check-circle' : 'circle-outline'}
                  size={20}
                  color={on ? colors.coral : colors.dove}
                />
              </Pressable>
            );
          })}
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
    head: { paddingVertical: space.md },
    title: {
      fontFamily: font.display,
      fontSize: 24,
      color: colors.ink,
      letterSpacing: -0.2,
    },
    hint: { ...typography.meta, marginTop: 4 },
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
