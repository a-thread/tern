import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { space } from '@shared/theme';
import { t } from '@shared/i18n/i18n';
import { themedStyles } from '@shared/theme/useTheme';
import { WeightTrend } from '@shared/components/WeightTrend';
import { useDayKey } from '@shared/hooks/useDayKey';
import { addDays } from '@shared/utils/date';
import { formatDecimal } from '@shared/i18n/formatNumber';
import { TrendCard, TrendFigure } from '../TrendCard';
import { useFocusLoad } from '../../hooks/useFocusLoad';
import { TrendRange, TrendRanges } from '../../models/trendRange';
import { averageFiber } from '../../models/intake';
import { useDigestion } from '@/domain/digestion/DigestionContext';
import {
  digestionDays,
  ratingWord,
} from '@/domain/digestion/models/digestionEntry';
import { useFood } from '@/domain/food/FoodContext';
import { useFoodDisplay } from '@/domain/food/hooks/useFoodDisplay';
import { fiberText } from '@/domain/food/models/fiberText';

/**
 * Average rating and how many were logged over the range, with fiber a day beside it.
 * Side by side only: fiber works over days, so nothing here claims one explains the other.
 */
export function DigestionTrendCard({
  range,
  refreshKey = 0,
}: {
  range: TrendRange;
  /** Bump to read the food history again (pull to refresh). */
  refreshKey?: number;
}) {
  const s = useStyles();
  const { entries } = useDigestion();
  const { showFiber } = useFoodDisplay();
  const { foodLog, loadHistory } = useFood();
  const today = useDayKey();
  const from = addDays(today, -(TrendRanges.DAYS[range] - 1));
  const days = digestionDays(entries, from, today);
  const count = days.reduce((sum, d) => sum + d.count, 0);
  const average = count
    ? days.reduce((sum, d) => sum + d.average * d.count, 0) / count
    : null;

  const [fiber, setFiber] = useState<ReturnType<typeof averageFiber>>(null);
  // Fiber reads at most 30 days, like the food card: more is a lot of rows for little gain.
  const fiberDays = range === TrendRange.Week ? 7 : 30;
  useFocusLoad(
    () =>
      showFiber
        ? loadHistory(addDays(today, -(fiberDays - 1)), today)
        : Promise.resolve({}),
    (byDay) => setFiber(averageFiber(byDay, today)),
    [showFiber, loadHistory, today, fiberDays, foodLog, refreshKey],
    'Could not load food history',
  );

  return (
    <TrendCard title={t('trends.digestion.title')}>
      {average === null ? (
        <Text style={s.sub}>{t('trends.digestion.none')}</Text>
      ) : (
        <>
          <TrendFigure
            value={t('trends.digestion.figure', {
              rating: formatDecimal(average.toFixed(1)),
              word: ratingWord(average),
            })}
            sub={t('trends.digestion.average', {
              count,
              range: TrendRanges.inWords(range),
            })}
          />
          {days.length > 1 ? (
            <WeightTrend
              trend={days.map((d) => d.average)}
              days={days.map((d) => d.day)}
              formatValue={(v) =>
                t('trends.digestion.point', {
                  rating: formatDecimal(v.toFixed(1)),
                })
              }
              spread={0.5}
              height={60}
            />
          ) : null}
        </>
      )}
      {showFiber && fiber ? (
        <View style={s.block}>
          <TrendFigure
            value={fiberText(fiber)}
            sub={t('trends.digestion.fiberADay', { days: fiberDays })}
          />
        </View>
      ) : null}
    </TrendCard>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    sub: typography.small,
    block: { marginTop: space.md },
  }),
);
