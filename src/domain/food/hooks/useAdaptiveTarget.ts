import { useCallback, useEffect, useMemo, useState } from 'react';

import { useDayKey } from '@shared/hooks/useDayKey';
import { addDays, weekStartKey } from '@shared/utils/date';
import { useSettings } from '../../settings/SettingsContext';
import { useWeight } from '../../weight/WeightContext';
import { useUnwellDays } from '../../unwell-days/UnwellDaysContext';
import { useFood } from '../FoodContext';
import { rescaleMacros } from '../models/macroSplit';
import {
  AdaptiveTarget,
  estimateBurn,
  cutHeldBack,
  suggestTarget,
  unwellExclusion,
  worthSuggesting,
  type BurnEstimate,
} from '../models/energyBalance';

/** The calorie targets the Targets screen allows. */
const TARGET_MIN = 1200;
const TARGET_MAX = 3500;

/** Weekly target suggestions; needs calories and weight tracked and "Adapt my target" on. */
export function useAdaptiveTarget() {
  const { settings, updateSettings } = useSettings();
  const { loadHistory, loadSkippedHistory, foodLog } = useFood();
  const { weightEntries } = useWeight();
  const { days: unwellDays } = useUnwellDays();
  const today = useDayKey();
  const excludedDays = useMemo(() => unwellExclusion(unwellDays), [unwellDays]);
  // No new suggestion while unwell or in the days after: eating then isn't a pattern to follow.
  const holding = excludedDays.has(today);

  const available =
    settings.trackFood && settings.trackCalories && settings.trackWeight;
  const on = available && settings.adaptTarget;
  const [estimate, setEstimate] = useState<BurnEstimate | null>(null);

  // Recomputed when the log or weigh-ins change (they're triggers, not inputs).
  useEffect(() => {
    if (!on) {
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
    on,
    today,
    loadHistory,
    loadSkippedHistory,
    weightEntries,
    foodLog.length,
    excludedDays,
  ]);

  const current = settings.calorieTarget;
  const ready = estimate?.status === 'ready' ? estimate : null;
  const suggestion = ready
    ? suggestTarget(ready.kcal, settings.aim, current, ready.weightLb, ready)
    : null;
  const heldBack =
    ready !== null &&
    cutHeldBack(ready.kcal, settings.aim, current, ready.weightLb, ready);
  const week = weekStartKey(today);
  const offer =
    on &&
    !holding &&
    suggestion !== null &&
    worthSuggesting(suggestion, current) &&
    settings.lastSuggestionWeek !== week;

  const apply = useCallback(() => {
    if (suggestion === null) return;
    const calorieTarget = Math.min(
      Math.max(suggestion, TARGET_MIN),
      TARGET_MAX,
    );
    updateSettings({
      calorieTarget,
      // The split stays the same; the grams follow the new target.
      macroTargets: rescaleMacros(
        settings.macroTargets,
        current,
        calorieTarget,
      ),
      lastSuggestionWeek: week,
    });
  }, [suggestion, settings.macroTargets, current, week, updateSettings]);

  /** "Not now": nothing more until next week. */
  const dismiss = useCallback(
    () => updateSettings({ lastSuggestionWeek: week }),
    [updateSettings, week],
  );

  /** Opting out entirely; Settings turns it back on. */
  const turnOff = useCallback(
    () => updateSettings({ adaptTarget: false }),
    [updateSettings],
  );

  return {
    available,
    on,
    estimate,
    suggestion,
    offer,
    heldBack,
    holding,
    apply,
    dismiss,
    turnOff,
  };
}
