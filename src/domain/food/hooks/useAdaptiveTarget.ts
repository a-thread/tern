import { useDayKey } from '@shared/hooks/useDayKey';
import { weekStartKey } from '@shared/utils/date';
import { useSettings } from '../../settings/SettingsContext';
import { worthSuggesting } from '../models/energyBalance';
import { adviseTarget } from '../models/targetAdvice';
import { useBurnEstimate } from './useBurnEstimate';
import { useTargetActions } from './useTargetActions';

/** Weekly target suggestions; needs calories and weight tracked and "Adapt my target" on. */
export function useAdaptiveTarget() {
  const { settings } = useSettings();
  const week = weekStartKey(useDayKey());

  const available =
    settings.trackFood && settings.trackCalories && settings.trackWeight;
  const on = available && settings.adaptTarget;

  const { estimate, holding } = useBurnEstimate(on);
  const advice = adviseTarget(estimate, settings.aim, settings.calorieTarget);
  const suggestion = advice?.suggestion ?? null;

  const showSuggestion =
    on &&
    !holding &&
    suggestion !== null &&
    worthSuggesting(suggestion, settings.calorieTarget) &&
    settings.lastSuggestionWeek !== week;

  return {
    available,
    on,
    estimate,
    suggestion,
    showSuggestion,
    heldBack: advice?.heldBack ?? false,
    holding,
    ...useTargetActions(suggestion),
  };
}
