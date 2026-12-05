import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { space } from '@shared/theme';
import { t } from '@shared/i18n/i18n';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { useDayKey } from '@shared/hooks/useDayKey';
import { addDays } from '@shared/utils/date';
import { TrendRange } from '../../models/trendRange';
import { TrendCard, TrendFigure } from '../TrendCard';
import { MacroBox } from './components/MacroBox/MacroBox';
import { useFocusLoad } from '../../hooks/useFocusLoad';
import { averageIntake, type IntakeAverage } from '../../models/intake';
import { useFood } from '@/domain/food/FoodContext';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useFoodDisplay } from '@/domain/food/hooks/useFoodDisplay';
import { formatNumber } from '@shared/i18n/formatNumber';

/** Average calories and macros logged over the last week (or 30 days for longer ranges). */
export function CaloriesTrendCard({
  range,
  refreshKey = 0,
}: {
  range: TrendRange;
  /** Bump to read the history again (pull to refresh). */
  refreshKey?: number;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  const { settings } = useSettings();
  const { showCalories, showMacros } = useFoodDisplay();
  const { foodLog, loadHistory } = useFood();
  const today = useDayKey();
  const [intake, setIntake] = useState<IntakeAverage | null>(null);
  // A longer window would mean loading a lot of rows for little gain.
  const foodDays = range === TrendRange.Week ? 7 : 30;

  useFocusLoad(
    () => loadHistory(addDays(today, -(foodDays - 1)), today),
    (byDay) => setIntake(averageIntake(byDay, today)),
    [loadHistory, today, foodDays, foodLog, refreshKey], // foodLog and refreshKey: read again after logging or a pull
    'Could not load food history',
  );

  const average = intake
    ? t('trends.food.average', { days: foodDays })
    : t('trends.food.none');

  // Calories and macros are tracked separately; the card shows whichever are shown.
  return (
    <TrendCard
      title={showCalories ? t('trends.food.calories') : t('trends.food.macros')}
    >
      {showCalories ? (
        <TrendFigure
          value={intake ? formatNumber(intake.calories) : '—'}
          sub={`${average} · ${t('trends.food.target', { calories: formatNumber(settings.calorieTarget) })}`}
        />
      ) : null}
      {showMacros ? (
        <View style={showCalories ? s.macroRow : s.macroRowAlone}>
          <MacroBox
            value={intake ? `${intake.protein}g` : '—'}
            label={t('trends.food.protein')}
            bg={colors.kelpTint}
            color={colors.kelp}
          />
          <MacroBox
            value={intake ? `${intake.carbs}g` : '—'}
            label={t('trends.food.carbs')}
            bg={colors.glacierTint}
            color={colors.glacierDeep}
          />
          <MacroBox
            value={intake ? `${intake.fat}g` : '—'}
            label={t('trends.food.fat')}
            bg={colors.sunTint}
            color={colors.sunDeep}
          />
        </View>
      ) : null}
      {/* With calories hidden, the macros say when there's nothing yet, as the calories line does. */}
      {!showCalories ? <Text style={s.macroSub}>{average}</Text> : null}
    </TrendCard>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    macroRow: { flexDirection: 'row', gap: 6, marginTop: space.sm + 1 },
    macroRowAlone: { flexDirection: 'row', gap: 6 },
    macroSub: { ...typography.small, marginTop: space.sm },
  }),
);
