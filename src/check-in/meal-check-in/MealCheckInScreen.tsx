import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { font, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Group, GroupLabel, SheetNav } from '@shared/components/ui';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { dayWord } from '@shared/utils/date';
import type { RootStackParamList } from '@/navigation/types';
import { Meal } from '@/domain/food/models/foodEntry';
import { useMealCheckIns } from '@/domain/meal-check-ins/MealCheckInsContext';
import {
  MEAL_SCORES,
  MealCheckInMetric,
  mealScoreWord,
} from '@/domain/meal-check-ins/models/mealCheckIn';
import { ScoreChoice } from '@shared/components/ScoreChoice/ScoreChoice';
import { NoteField } from './components/NoteField/NoteField';
import { mealWord } from '@/domain/food/models/meals';
import { t } from '@shared/i18n/i18n';

type Props = NativeStackScreenProps<RootStackParamList, 'MealCheckIn'>;

/** "lunch", or "your snack": how the meal reads in a sentence. */
const mealWords = (meal: Meal) =>
  meal === Meal.Snack ? t('checkIn.mealCheckIn.yourSnack') : mealWord(meal);

const scoreWords = (metric: MealCheckInMetric) =>
  MEAL_SCORES.map((n) => mealScoreWord(metric, n));

/** Nothing is judged; it's only there to look back on. */
export default function MealCheckInScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const s = useStyles();
  const { meal } = route.params;
  const insets = useSafeAreaInsets();
  const { day, today } = useViewedDay();
  const { forMeal, checkIn, clear } = useMealCheckIns();
  const existing = forMeal(meal);
  const [fullness, setFullness] = useState<number | null>(
    existing?.fullness ?? null,
  );
  const [feeling, setFeeling] = useState<number | null>(
    existing?.feeling ?? null,
  );
  const [note, setNote] = useState(existing?.note ?? '');
  const words = mealWords(meal);

  const save = () => {
    if (fullness === null || feeling === null) return;
    checkIn(meal, fullness, feeling, note);
    navigation.goBack();
  };

  const remove = () => {
    clear(meal);
    navigation.goBack();
  };

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <SheetNav
        title={t('checkIn.mealCheckIn.howWasIt')}
        leftLabel={t('shared.action.cancel')}
        onLeftPress={() => navigation.goBack()}
        rightLabel={t('shared.action.save')}
        onRightPress={save}
        rightDisabled={fullness === null || feeling === null}
      />

      <ScrollView
        keyboardShouldPersistTaps='handled'
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 40,
        }}
      >
        <View style={s.head}>
          <Text style={s.title}>
            {t('checkIn.mealCheckIn.howWas', { words })}
          </Text>
          <Text style={s.sub}>{dayWord(day, today)}</Text>
        </View>

        <GroupLabel>{t('checkIn.mealCheckIn.howFullAreYou')}</GroupLabel>
        <ScoreChoice
          words={scoreWords(MealCheckInMetric.Fullness)}
          label={t('checkIn.mealCheckIn.fullness')}
          value={fullness}
          onChange={setFullness}
          color={colors.kelp}
          tint={colors.kelpTint}
        />

        <GroupLabel>{t('checkIn.mealCheckIn.howDoYouFeel')}</GroupLabel>
        <ScoreChoice
          words={scoreWords(MealCheckInMetric.Feeling)}
          label={t('checkIn.mealCheckIn.feeling')}
          value={feeling}
          onChange={setFeeling}
          color={colors.violet}
          tint={colors.violetTint}
        />

        <GroupLabel>{t('checkIn.mealCheckIn.noteOptional')}</GroupLabel>
        <NoteField value={note} onChange={setNote} />

        <Text style={s.hint}>{t('checkIn.mealCheckIn.thereAreNoRight')}</Text>

        {existing ? (
          <Group style={{ marginTop: space.lg }}>
            <Pressable
              style={s.row}
              onPress={remove}
              accessibilityRole='button'
            >
              <Text style={s.danger}>
                {t('checkIn.mealCheckIn.removeThisNote')}
              </Text>
            </Pressable>
          </Group>
        ) : null}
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
    sub: { ...typography.meta, marginTop: 4 },
    hint: {
      ...typography.caption,
      textAlign: 'center',
      lineHeight: 17,
      paddingHorizontal: 12,
      marginTop: space.lg,
    },
    row: { paddingHorizontal: 13, paddingVertical: 12 },
    danger: { ...typography.rowTitle, color: colors.danger },
  }),
);
