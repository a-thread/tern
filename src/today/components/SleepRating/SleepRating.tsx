import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@shared/theme/useTheme';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { ScoreChoice } from '@shared/components/ScoreChoice/ScoreChoice';
import { useSleep } from '@/domain/sleep/SleepContext';
import { SleepScale } from '@/domain/sleep/models/sleepScale';
import { t } from '@shared/i18n/i18n';

/** Rates the viewed day's night in one tap, under its row; the row folds it away once rated. */
export function SleepRating() {
  const { colors } = useTheme();
  const { day } = useViewedDay();
  const sleep = useSleep();
  return (
    <View style={s.wrap}>
      <ScoreChoice
        compact
        words={SleepScale.WORDS}
        label={t('today.doneList.rateTheNight')}
        value={null}
        onChange={(n) => sleep.rate(day, n)}
        color={colors.night}
        tint={colors.nightTint}
      />
    </View>
  );
}

// In line with the row's title, past its icon.
const s = StyleSheet.create({
  wrap: { paddingLeft: 52, paddingRight: 13, paddingBottom: 10 },
});
