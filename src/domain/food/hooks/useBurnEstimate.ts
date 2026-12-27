import { useEffect, useMemo, useState } from 'react';

import { useDayKey } from '@shared/hooks/useDayKey';
import { addDays } from '@shared/utils/date';
import { useWeight } from '../../weight/WeightContext';
import { useUnwellDays } from '../../unwell-days/UnwellDaysContext';
import { useFood } from '../FoodContext';
import {
  AdaptiveTarget,
  estimateBurn,
  unwellExclusion,
  type BurnEstimate,
} from '../models/energyBalance';

/** Energy use as the log and weigh-ins show it. Nothing is read while not `enabled`. */
export function useBurnEstimate(enabled: boolean) {
  const { loadHistory, loadSkippedHistory, foodLog } = useFood();
  const { weightEntries } = useWeight();
  const { days: unwellDays } = useUnwellDays();
  const today = useDayKey();
  const excludedDays = useMemo(() => unwellExclusion(unwellDays), [unwellDays]);
  const [estimate, setEstimate] = useState<BurnEstimate | null>(null);

  // Recomputed when the log or weigh-ins change (they're triggers, not inputs).
  useEffect(() => {
    if (!enabled) {
      setEstimate(null);
      return;
    }
    let cancelled = false;
    const from = addDays(today, -(AdaptiveTarget.WINDOW_DAYS + 1));
    const to = addDays(today, -1);
    Promise.all([loadHistory(from, to), loadSkippedHistory(from, to)])
      .then(([foodByDay, skippedByDay]) => {
        if (cancelled) return;
        setEstimate(
          estimateBurn({
            foodByDay,
            skippedByDay,
            weighs: weightEntries,
            today,
            excludedDays,
          }),
        );
      })
      .catch((e) => console.warn('Could not work out the adaptive target', e));
    return () => {
      cancelled = true;
    };
  }, [
    enabled,
    today,
    loadHistory,
    loadSkippedHistory,
    weightEntries,
    foodLog.length,
    excludedDays,
  ]);

  return {
    estimate,
    // Unwell, or just after: eating then isn't a pattern to follow.
    holding: excludedDays.has(today),
  };
}
