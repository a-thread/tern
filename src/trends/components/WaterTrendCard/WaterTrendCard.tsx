import React, { useState } from 'react';

import { t } from '@shared/i18n/i18n';
import { StepBars } from '../StepBars/StepBars';
import { TrendCard, TrendFigure } from '../TrendCard/TrendCard';
import { useDayKey } from '@shared/hooks/useDayKey';
import { LoadState, useFocusLoad } from '../../hooks/useFocusLoad';
import { TrendLoadFailed } from '../TrendLoadFailed/TrendLoadFailed';
import { addDays } from '@shared/utils/date';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useUnits } from '@/domain/settings/hooks/useUnits';
import { averageDaily, bucketWater } from './models/waterBars';
import { totalsByDay } from '@/domain/water/models/waterEntry';
import { TrendRanges, TrendRange } from '../../models/trendRange';
import { useWater } from '@/domain/water/WaterContext';

/** Average water per day, and a bar per day (or week), for the Trends range. */
export default function WaterTrendCard({
  range,
  refreshKey = 0,
}: {
  range: TrendRange;
  /** Bump to read the history again (pull to refresh). */
  refreshKey?: number;
}) {
  const { settings } = useSettings();
  const { formatVolume } = useUnits();
  const { totalOz, loadRange } = useWater(); // totalOz is a trigger: reload after logging a drink
  const today = useDayKey();
  const [byDay, setByDay] = useState<Record<string, number>>({});

  const { state, retry } = useFocusLoad(
    () => loadRange(addDays(today, -(TrendRanges.DAYS[range] - 1)), today),
    (entries) => setByDay(totalsByDay(entries)),
    [loadRange, today, range, totalOz, refreshKey],
    'Could not load water history',
  );

  const average = averageDaily(byDay, today, TrendRanges.DAYS[range]);
  const bars = bucketWater(byDay, settings.waterGoalOz, range, today);

  if (state === LoadState.Failed) {
    return (
      <TrendCard title={t('trends.water.title')}>
        <TrendLoadFailed onRetry={retry} />
      </TrendCard>
    );
  }

  const sub =
    average === null
      ? t('trends.water.none')
      : t('trends.water.average', {
          range: TrendRanges.inWords(range),
          goal: formatVolume(settings.waterGoalOz),
        });

  return (
    <TrendCard title={t('trends.water.title')}>
      <TrendFigure
        value={average === null ? '—' : formatVolume(average)}
        sub={state === LoadState.Loading ? ' ' : sub}
      />
      {/* Nothing logged: the line above says so, without an empty chart under it. */}
      {average === null ? null : (
        <StepBars
          days={bars}
          goal={settings.waterGoalOz}
          showLegend={false}
          showLabels={range !== TrendRange.Month}
          formatValue={(bar) =>
            bar.week
              ? t('trends.water.valueADay', { amount: formatVolume(bar.value) })
              : formatVolume(bar.value)
          }
        />
      )}
    </TrendCard>
  );
}
