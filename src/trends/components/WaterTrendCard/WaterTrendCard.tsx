import React from 'react';

import { t } from '@shared/i18n/i18n';
import { StepBars } from '../StepBars/StepBars';
import { TrendCard, TrendFigure } from '../TrendCard/TrendCard';
import { useDayKey } from '@shared/hooks/useDayKey';
import { useRangeLoad } from '../../hooks/useRangeLoad';
import { TrendLoadFailed } from '../TrendLoadFailed/TrendLoadFailed';
import { addDays } from '@shared/utils/date';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useUnits } from '@/domain/settings/hooks/useUnits';
import { averageDaily, bucketWater } from './models/waterBars';
import { totalsByDay } from '@/domain/water/models/waterEntry';
import { TrendRanges, TrendRange } from '@shared/models/trendRange';
import { useWater } from '@/domain/water/WaterContext';

export default function WaterTrendCard({
  range,
  refreshKey = 0,
}: {
  range: TrendRange;
  refreshKey?: number;
}) {
  const { settings } = useSettings();
  const { formatVolume } = useUnits();
  const { totalOz, loadRange } = useWater(); // totalOz is a trigger: reload after logging a drink
  const today = useDayKey();

  const { loaded, failed, loading, retry } = useRangeLoad(
    range,
    () => loadRange(addDays(today, -(TrendRanges.DAYS[range] - 1)), today),
    [loadRange, today, totalOz, refreshKey],
    'Could not load water history',
  );

  const shown = loaded?.range ?? range;
  const byDay = totalsByDay(loaded?.data ?? []);
  const average = averageDaily(byDay, today, TrendRanges.DAYS[shown]);
  const bars = bucketWater(byDay, settings.waterGoalOz, shown, today);

  if (failed) {
    return (
      <TrendCard title={t('trends.water.title')}>
        <TrendLoadFailed onRetry={retry} />
      </TrendCard>
    );
  }

  const sub =
    average === null
      ? t('trends.water.none', { range: TrendRanges.inWords(shown) })
      : t('trends.water.average', {
          range: TrendRanges.inWords(shown),
          goal: formatVolume(settings.waterGoalOz),
        });

  return (
    <TrendCard title={t('trends.water.title')} loading={loading}>
      <TrendFigure
        value={average === null ? '—' : formatVolume(average)}
        sub={loaded ? sub : ' '}
      />
      {/* Nothing logged: the line above says so, without an empty chart under it. */}
      {average === null ? null : (
        <StepBars
          days={bars}
          goal={settings.waterGoalOz}
          showLegend={false}
          showLabels={shown !== TrendRange.Month}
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
