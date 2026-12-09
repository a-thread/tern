import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { font, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Chevron, Group, GroupLabel, SheetNav } from '@shared/components/ui';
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

/** One tap on a day copies the viewed day's food (or one meal) into that day's plan. */
export default function CopyFoodScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const meal = route.params?.meal;
  const { day, today, editable, planning, setDay } = useViewedDay();
  const { foodLog, plannedLog, copyToDay } = useFood();
  const entries = copySource(foodLog, plannedLog, editable || planning, meal);

  const copyTo = (toDay: string) => {
    if (!copyToDay(entries, toDay)) return;
    toast.show(t('food.copyFood.copied', { day: formatShortDate(toDay) }), {
      label: t('food.copyFood.show'),
      onPress: () => setDay(toDay),
    });
    navigation.goBack();
  };

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <SheetNav
        title={t('food.copyFood.title')}
        leftLabel={t('shared.action.cancel')}
        onLeftPress={() => navigation.goBack()}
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
          {copyTargets(day, today, PlanAhead.DAYS).map((target) => (
            <Pressable
              key={target}
              style={s.row}
              android_ripple={{ color: colors.doveTint }}
              onPress={() => copyTo(target)}
              disabled={!entries.length}
              accessibilityRole='button'
            >
              <Text style={s.day}>
                {target === today ? t('date.today') : formatLongDate(target)}
              </Text>
              <Chevron />
            </Pressable>
          ))}
        </Group>
      </ScrollView>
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
  }),
);
