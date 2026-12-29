import React, { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { t } from '@shared/i18n/i18n';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { useDayKey } from '@shared/hooks/useDayKey';
import { addDays } from '@shared/utils/date';
import { formatDecimal } from '@shared/i18n/formatNumber';
import { TrendCard, TrendHeader } from '../TrendCard/TrendCard';
import { Insight } from '../Insight/Insight';
import { DigestionForecast } from './components/DigestionForecast/DigestionForecast';
import { digestionSlots } from './models/digestionSlots';
import { LoadState, useFocusLoad } from '../../hooks/useFocusLoad';
import { TrendRanges, type TrendRange } from '@shared/models/trendRange';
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
 * The range's typical weather and each day's, with fiber a day beside it.
 * Side by side only: fiber works over days, so nothing here claims one explains the other.
 */
export function DigestionTrendCard({
  range,
  refreshKey = 0,
}: {
  range: TrendRange;
  refreshKey?: number;
}) {
  const s = useStyles();
  const { colors } = useTheme();
  const { entries } = useDigestion();
  const { showFiber } = useFoodDisplay();
  const { foodLog, loadHistory } = useFood();
  const today = useDayKey();
  const slots = digestionSlots(entries, range, today);
  // From the first bar, so the header never counts what no bar shows.
  const days = digestionDays(entries, slots[0].key, today);
  const count = days.reduce((sum, d) => sum + d.count, 0);
  const average = count
    ? days.reduce((sum, d) => sum + d.average * d.count, 0) / count
    : null;

  const [fiber, setFiber] = useState<ReturnType<typeof averageFiber>>(null);
  const { state } = useFocusLoad(
    () =>
      showFiber
        ? loadHistory(addDays(today, -(TrendRanges.DAYS[range] - 1)), today)
        : Promise.resolve({}),
    (byDay) => setFiber(averageFiber(byDay, today)),
    [showFiber, loadHistory, today, range, foodLog, refreshKey],
    'Could not load food history',
  );

  // After a failed read, `fiber` still holds the last range's figure.
  const fiberShown =
    showFiber &&
    state !== LoadState.Failed &&
    fiber !== null &&
    (fiber.complete || Math.round(fiber.grams) > 0);

  return (
    <TrendCard>
      {average === null ? (
        <>
          <Text style={s.title}>{t('trends.digestion.title')}</Text>
          <Text style={s.sub}>{t('trends.digestion.none')}</Text>
        </>
      ) : (
        <>
          <TrendHeader
            title={t('trends.digestion.title')}
            value={ratingWord(average)}
            sub={t('trends.digestion.average', {
              count,
              rating: formatDecimal(average.toFixed(1)),
              range: TrendRanges.inWords(range),
            })}
          />
          <DigestionForecast key={range} range={range} slots={slots} />
        </>
      )}
      {/* No food had a fiber figure: nothing to say. */}
      {fiberShown ? (
        <Insight bg={colors.glacierTint}>
          {t('trends.digestion.fiberADay', {
            fiber: fiberText(fiber),
            range: TrendRanges.inWords(range),
          })}
        </Insight>
      ) : null}
    </TrendCard>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    title: typography.label,
    sub: typography.small,
  }),
);
