import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { GroupLabel } from '@shared/components/ui';
import { WeightTrend } from '@shared/components/WeightTrend/WeightTrend';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { addDays } from '@shared/utils/date';
import { t } from '@shared/i18n/i18n';
import { formatDecimal } from '@shared/i18n/formatNumber';
import { useMood } from '@/domain/mood/MoodContext';
import { MoodMetric } from '@/domain/mood/models/moodEntry';
import {
  average,
  entriesBetween,
  seriesOf,
} from '@/domain/mood/models/moodStats';

/** The last seven days of one metric; nothing until there is something to average. */
export function WeekAverage({
  metric,
  label,
}: {
  metric: MoodMetric;
  label: string;
}) {
  const s = useStyles();
  const { day } = useViewedDay();
  const { entries } = useMood();
  const week = entriesBetween(entries, addDays(day, -6), day);
  const weekAvg = average(week, metric);
  if (weekAvg === null) return null;
  return (
    <>
      <GroupLabel>{t('checkIn.checkIn.thisWeek')}</GroupLabel>
      <View style={s.card}>
        <View style={s.top}>
          <Text
            style={s.val}
          >{`${label} ${formatDecimal(weekAvg.toFixed(1))}`}</Text>
          <Text style={s.sub}>{t('checkIn.checkIn.n7DayAverage')}</Text>
        </View>
        <WeightTrend trend={seriesOf(week, metric)} spread={0.5} height={44} />
      </View>
    </>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: space.md + 1,
    },
    top: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      marginBottom: 8,
    },
    val: { fontFamily: font.displayMedium, fontSize: 19, color: colors.ink },
    sub: typography.caption,
  }),
);
