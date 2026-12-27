import { useCallback } from 'react';

import { useDayKey } from '@shared/hooks/useDayKey';
import { weekStartKey } from '@shared/utils/date';
import { useSettings } from '../../settings/SettingsContext';
import { CalorieTarget } from '../models/calorieTarget';
import { rescaleMacros } from '../models/macroSplit';

/** What someone can answer a target suggestion with. */
export function useTargetActions(suggestion: number | null) {
  const { settings, updateSettings } = useSettings();
  const week = weekStartKey(useDayKey());

  const apply = useCallback(() => {
    if (suggestion === null) return;
    const calorieTarget = CalorieTarget.clamp(suggestion);
    updateSettings({
      calorieTarget,
      // The split stays the same; the grams follow the new target.
      macroTargets: rescaleMacros(
        settings.macroTargets,
        settings.calorieTarget,
        calorieTarget,
      ),
      lastSuggestionWeek: week,
    });
  }, [
    suggestion,
    settings.macroTargets,
    settings.calorieTarget,
    week,
    updateSettings,
  ]);

  /** "Not now": nothing more until next week. */
  const dismiss = useCallback(
    () => updateSettings({ lastSuggestionWeek: week }),
    [updateSettings, week],
  );

  /** Opting out entirely, offer included; Settings turns it back on. */
  const turnOff = useCallback(
    () =>
      updateSettings({
        adaptTarget: false,
        onboarding: { ...settings.onboarding, estimateOfferHidden: true },
      }),
    [settings.onboarding, updateSettings],
  );

  return { apply, dismiss, turnOff };
}
