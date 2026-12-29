import React, { useMemo, useState } from 'react';

import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';
import { useDayKey } from '@shared/hooks/useDayKey';
import { addDays } from '@shared/utils/date';
import { useFood } from '@/domain/food/FoodContext';
import { useWeight } from '@/domain/weight/WeightContext';
import { useUnwellDays } from '@/domain/unwell-days/UnwellDaysContext';
import {
  AdaptiveTarget,
  energyHistory,
  unwellExclusion,
  type EnergyPoint,
} from '@/domain/food/models/energyBalance';
import type { TrendRange } from '@shared/models/trendRange';
import { LoadState, useFocusLoad } from '../../hooks/useFocusLoad';
import { TrendCard, TrendFigure } from '../TrendCard/TrendCard';
import { TrendLoadFailed } from '../TrendLoadFailed/TrendLoadFailed';
import { EnergyChart } from './components/EnergyChart/EnergyChart';
import { energySpan } from './models/energySpan';

/** Why the adaptive target moves; shown while it's on. */
export function EnergyTrendCard({
  range,
  refreshKey = 0,
}: {
  range: TrendRange;
  refreshKey?: number;
}) {
  const { loadHistory, loadSkippedHistory, foodLog } = useFood();
  const { weightEntries } = useWeight();
  const { days: unwellDays } = useUnwellDays();
  const excludedDays = useMemo(() => unwellExclusion(unwellDays), [unwellDays]);
  const today = useDayKey();
  const [points, setPoints] = useState<EnergyPoint[]>([]);

  const { count, stepDays } = energySpan(range);
  // The oldest point looks back a whole window of its own.
  const from = addDays(
    today,
    -((count - 1) * stepDays + AdaptiveTarget.WINDOW_DAYS + 1),
  );
  const to = addDays(today, -1);
  const { state, retry } = useFocusLoad(
    () => Promise.all([loadHistory(from, to), loadSkippedHistory(from, to)]),
    ([foodByDay, skippedByDay]) =>
      setPoints(
        energyHistory({
          foodByDay,
          skippedByDay,
          weighs: weightEntries,
          today,
          count,
          stepDays,
          excludedDays,
        }),
      ),
    [
      loadHistory,
      loadSkippedHistory,
      weightEntries,
      excludedDays,
      today,
      range,
      foodLog.length,
      refreshKey,
    ], // foodLog.length: read again after logging
    'Could not load the energy estimate',
  );

  if (state === LoadState.Failed) {
    return (
      <TrendCard title={t('trends.energy.title')}>
        <TrendLoadFailed onRetry={retry} />
      </TrendCard>
    );
  }

  // The estimate as it stands now, the one Settings shows, whatever the range.
  const now = points[points.length - 1]?.burn ?? null;
  const sub = now
    ? t('trends.energy.likely', {
        low: formatNumber(now.low),
        high: formatNumber(now.high),
      })
    : t('trends.energy.learning', {
        days: AdaptiveTarget.MIN_LOGGED_DAYS,
        weighIns: AdaptiveTarget.MIN_WEIGH_INS,
      });

  return (
    <TrendCard title={t('trends.energy.title')}>
      <TrendFigure
        value={
          now
            ? t('trends.energy.perDay', { calories: formatNumber(now.kcal) })
            : '—'
        }
        sub={state === LoadState.Loading ? ' ' : sub}
      />
      {points.some((p) => p.burn !== null) ? (
        <EnergyChart points={points} />
      ) : null}
    </TrendCard>
  );
}
