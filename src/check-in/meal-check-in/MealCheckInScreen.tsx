import React, { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Group, GroupLabel, SheetPage } from '@shared/components/ui';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { dayWord } from '@shared/utils/date';
import type { RootStackParamList } from '../../navigation/types';
import { Meal } from '../../domain/food/models/foodEntry';
import { useMealCheckIns } from '../../domain/meal-check-ins/MealCheckInsContext';
import {
  MEAL_SCORES,
  MealCheckInMetric,
  mealScoreWord,
} from '../../domain/meal-check-ins/models/mealCheckIn';
import { BurstLooks } from '@shared/components/PickBurst/models/burstLook';
import { ScoreChoice } from '@shared/components/ScoreChoice/ScoreChoice';
import { NoteField } from './components/NoteField/NoteField';
import { mealWord } from '../../domain/food/models/meals';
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
    <SheetPage
      title={t('checkIn.mealCheckIn.howWasIt')}
      onCancel={() => navigation.goBack()}
      save={{ onPress: save, disabled: fullness === null || feeling === null }}
      heading={t('checkIn.mealCheckIn.howWas', { words })}
      subheading={dayWord(day, today)}
    >
      <GroupLabel>{t('checkIn.mealCheckIn.howFullAreYou')}</GroupLabel>
      <ScoreChoice
        lively
        burst={BurstLooks.LEAVES}
        words={scoreWords(MealCheckInMetric.Fullness)}
        label={t('checkIn.mealCheckIn.fullness')}
        value={fullness}
        onChange={setFullness}
        color={colors.kelp}
        tint={colors.kelpTint}
      />

      <GroupLabel>{t('checkIn.mealCheckIn.howDoYouFeel')}</GroupLabel>
      <ScoreChoice
        lively
        burst={BurstLooks.BLOOM}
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
          <Pressable style={s.row} onPress={remove} accessibilityRole='button'>
            <Text style={s.danger}>
              {t('checkIn.mealCheckIn.removeThisNote')}
            </Text>
          </Pressable>
        </Group>
      ) : null}
    </SheetPage>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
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
