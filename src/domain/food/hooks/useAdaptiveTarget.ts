import { useDayKey } from '@shared/hooks/useDayKey';
import { weekStartKey } from '@shared/utils/date';
import { useSettings } from '../../settings/SettingsContext';
import { useSubscription } from '../../subscription/SubscriptionContext';
import { worthSuggesting } from '../models/energyBalance';
import { adviseTarget } from '../models/targetAdvice';
import { useBurnEstimate } from './useBurnEstimate';
import { useTargetActions } from './useTargetActions';

/**
 * Weekly target suggestions; needs calories and weight tracked, "Adapt my target" on and Tern
 * Plus.
 */
export function useAdaptiveTarget() {
  const { settings } = useSettings();
  const plus = useSubscription();
  const week = weekStartKey(useDayKey());

  const available =
    settings.trackFood && settings.trackCalories && settings.trackWeight;
  const on = available && plus.unlocked && settings.adaptTarget;
  const locked = available && plus.locked;
  const switchedOff = available && plus.unlocked && !settings.adaptTarget;
  // Today offers it, until turned down, to someone without Plus or with the switch off.
  const mayOffer =
    (locked || switchedOff) && !settings.onboarding.estimateOfferHidden;

  // Also runs before it is offered, to know when the log is enough.
  const { estimate, holding } = useBurnEstimate(on || mayOffer);
  const advice = adviseTarget(estimate, settings.aim, settings.calorieTarget);
  const suggestion = advice?.suggestion ?? null;

  const showSuggestion =
    on &&
    !settings.askAim &&
    !holding &&
    suggestion !== null &&
    worthSuggesting(suggestion, settings.calorieTarget) &&
    settings.lastSuggestionWeek !== week;
  // Neither is put in front of someone who hides calories or is unwell.
  const mayPrompt = settings.showCalories && !holding;
  const offerEstimate =
    mayOffer && mayPrompt && advice !== null && !advice.cutsHeld;
  const needsAim = on && mayPrompt && settings.askAim;

  return {
    available,
    on,
    locked,
    unlocked: plus.unlocked,
    offerEstimate,
    needsAim,
    estimate,
    suggestion,
    showSuggestion,
    heldBack: advice?.heldBack ?? false,
    paceGap: advice?.paceGap ?? null,
    holding,
    ...useTargetActions(suggestion),
  };
}
