import React, { useMemo } from 'react';

import { useDayKey } from '@shared/hooks/useDayKey';
import { formatDecimal } from '@shared/i18n/formatNumber';
import { t } from '@shared/i18n/i18n';
import { useTheme } from '@shared/theme/useTheme';
import { useMood } from '@/domain/mood/MoodContext';
import { useSleep } from '@/domain/sleep/SleepContext';
import { sleepMoodContrast } from '@/domain/sleep/models/sleepMoodContrast';
import { sleepLength } from '@/domain/sleep/models/sleepWords';
import { TrendCard, TrendHeader } from '../TrendCard';
import { Insight } from '../Insight';
import { TrendRange, TrendRanges } from '../../models/trendRange';
import { sleepBars } from '../../models/sleepBars';
import { SleepBars } from './components/SleepBars/SleepBars';

/** The nightly average and its rating, over a bar per night (or week), laid out like the steps card. */
export function SleepTrendCard({ range }: { range: TrendRange }) {
  const today = useDayKey();
  const { colors } = useTheme();
  const { nights, quietHours } = useSleep();
  const mood = useMood();
  const { slots, scale, averageMinutes, averageRating } = sleepBars(
    nights,
    range,
    today,
  );
  const rangeWords = TrendRanges.inWords(range);
  // From all the history, not the range: a week or a month is rarely enough to compare.
  const contrast = useMemo(
    () =>
      mood.enabled ? sleepMoodContrast(nights, mood.entries, quietHours) : null,
    [mood.enabled, mood.entries, nights, quietHours],
  );

  return (
    <TrendCard>
      <TrendHeader
        title={t('trends.sleep.title')}
        value={averageMinutes === null ? '—' : sleepLength(averageMinutes)}
        sub={
          averageRating === null
            ? t('trends.sleep.nightlyAverage', { range: rangeWords })
            : t('trends.sleep.nightlyAverageRated', {
                range: rangeWords,
                rating: formatDecimal(averageRating.toFixed(1)),
              })
        }
      />
      <SleepBars
        slots={slots}
        scale={scale}
        weekly={range === TrendRange.SixMonths}
      />
      {contrast ? (
        <Insight bg={colors.nightTint}>
          {t('trends.sleep.mood', {
            nights: contrast.nights,
            short: formatDecimal(contrast.short.toFixed(1)),
            longer: formatDecimal(contrast.longer.toFixed(1)),
          })}
        </Insight>
      ) : null}
    </TrendCard>
  );
}
