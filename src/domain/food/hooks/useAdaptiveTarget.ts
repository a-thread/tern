import { useDayKey } from '@shared/hooks/useDayKey';
import { weekStartKey } from '@shared/utils/date';
import { useSettings } from '../../settings/SettingsContext';
import { useSubscription } from '../../subscription/SubscriptionContext';
import { adviseTarget } from '../models/targetAdvice';
import {
  needsEstimate,
  targetAccess,
  targetNote,
  targetPrompt,
  TargetPrompt,
} from '../models/targetPrompt';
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

  const access = targetAccess(settings, plus);

  const { estimate, holding, failed, retry } = useBurnEstimate(
    needsEstimate(access, settings),
  );
  const advice = adviseTarget(estimate, settings.aim, settings.calorieTarget);
  const prompt = targetPrompt({ access, settings, advice, holding, week });
  // Set only while there is one to show.
  const suggestion =
    prompt === TargetPrompt.Suggestion ? (advice?.suggestion ?? null) : null;

  return {
    access,
    prompt,
    estimate,
    suggestion,
    note: targetNote({ prompt, settings, advice, holding, week }),
    paceGap: advice?.paceGap ?? null,
    failed,
    retry,
    ...useTargetActions(suggestion),
  };
}
