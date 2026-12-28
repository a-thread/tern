import React from 'react';
import { Text, View, StyleSheet } from 'react-native';

import { space } from '@shared/theme';
import { t } from '@shared/i18n/i18n';
import { themedStyles } from '@shared/theme/useTheme';
import { WeightTrend } from '@shared/components/WeightTrend/WeightTrend';
import { TrendCard, TrendFigure } from '../TrendCard/TrendCard';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { useDayKey } from '@shared/hooks/useDayKey';
import { addDays } from '@shared/utils/date';
import { TrendRanges, type TrendRange } from '../../models/trendRange';
import {
  average,
  entriesBetween,
  seriesOf,
} from '@/domain/mood/models/moodStats';
import { MoodMetric } from '@/domain/mood/models/moodEntry';
import { useMood } from '@/domain/mood/MoodContext';
import { formatDecimal } from '@shared/i18n/formatNumber';

const METRICS = [MoodMetric.Mood, MoodMetric.Stress];

/** Average mood and stress for the Trends range, each with its line. Tapping opens today's check-in. */
export default function MoodTrendCard({ range }: { range: TrendRange }) {
  const s = useStyles();
  const navigation = useRootNavigation();
  const { entries } = useMood();
  const today = useDayKey();
  const inRange = entriesBetween(
    entries,
    addDays(today, -(TrendRanges.DAYS[range] - 1)),
    today,
  );

  return (
    <TrendCard
      title={t('trends.mood.title')}
      onPress={() => navigation.navigate('CheckIn')}
    >
      {inRange.length === 0 ? (
        <Text style={s.sub}>{t('trends.mood.none')}</Text>
      ) : (
        METRICS.map((metric, i) => {
          const avg = average(inRange, metric);
          return (
            <View key={metric} style={i > 0 ? s.block : undefined}>
              <TrendFigure
                value={
                  avg === null
                    ? '—'
                    : t(`trends.mood.figure.${metric}`, {
                        score: formatDecimal(avg.toFixed(1)),
                      })
                }
                sub={t('trends.mood.average', {
                  range: TrendRanges.inWords(range),
                })}
              />
              {inRange.length > 1 ? (
                <WeightTrend
                  trend={seriesOf(inRange, metric)}
                  days={inRange.map((e) => e.day)}
                  formatValue={(v) =>
                    t(`trends.mood.point.${metric}`, { score: v })
                  }
                  spread={0.5}
                  height={60}
                />
              ) : null}
            </View>
          );
        })
      )}
    </TrendCard>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    sub: typography.small,
    block: { marginTop: space.md },
  }),
);
