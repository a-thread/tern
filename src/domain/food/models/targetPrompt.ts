import type { AppSettings } from '../../settings/models/appSettings';
import { worthSuggesting } from './energyBalance';
import type { TargetAdvice } from './targetAdvice';

/** The settings these rules read. */
export type PromptSettings = Pick<
  AppSettings,
  | 'trackFood'
  | 'trackCalories'
  | 'trackWeight'
  | 'adaptTarget'
  | 'showCalories'
  | 'askAim'
  | 'calorieTarget'
  | 'lastSuggestionWeek'
> & { onboarding: Pick<AppSettings['onboarding'], 'estimateOfferHidden'> };

/** Where someone stands with the adaptive target. */
export enum TargetAccess {
  /** Calories or weight aren't tracked, so it has nothing to work from. */
  NotTracked = 'notTracked',
  /** Tern Plus status isn't known yet, so it neither runs nor is sold. */
  Checking = 'checking',
  Locked = 'locked',
  Off = 'off',
  On = 'on',
}

/** The one thing to put in front of them, if anything. */
export enum TargetPrompt {
  None = 'none',
  /** The log can power the target: turn it on, or get Plus. */
  Offer = 'offer',
  PickAim = 'pickAim',
  Suggestion = 'suggestion',
}

/** What Targets says under the estimate when there is no suggestion to show. */
export enum TargetNote {
  None = 'none',
  Fits = 'fits',
  CutHeldBack = 'cutHeldBack',
  /** A different target was suggested and answered this week. */
  NextWeek = 'nextWeek',
}

export function targetAccess(
  settings: PromptSettings,
  plus: { unlocked: boolean; locked: boolean },
): TargetAccess {
  const { trackFood, trackCalories, trackWeight, adaptTarget } = settings;
  if (!(trackFood && trackCalories && trackWeight))
    return TargetAccess.NotTracked;
  if (plus.locked) return TargetAccess.Locked;
  if (!plus.unlocked) return TargetAccess.Checking;
  return adaptTarget ? TargetAccess.On : TargetAccess.Off;
}

/** Whether it may still be offered: not yet on, and the offer never turned down. */
function mayOffer(access: TargetAccess, settings: PromptSettings): boolean {
  return (
    (access === TargetAccess.Locked || access === TargetAccess.Off) &&
    !settings.onboarding.estimateOfferHidden
  );
}

/** The log is also read before an offer, to know when it is enough. */
export function needsEstimate(
  access: TargetAccess,
  settings: PromptSettings,
): boolean {
  return access === TargetAccess.On || mayOffer(access, settings);
}

export function targetPrompt({
  access,
  settings,
  advice,
  holding,
  week,
}: {
  access: TargetAccess;
  settings: PromptSettings;
  advice: TargetAdvice | null;
  /** Unwell, or just after. */
  holding: boolean;
  week: string;
}): TargetPrompt {
  // No prompt for someone who hides calories or is unwell.
  if (!settings.showCalories || holding) return TargetPrompt.None;

  if (mayOffer(access, settings)) {
    return advice && !advice.cutsHeld ? TargetPrompt.Offer : TargetPrompt.None;
  }

  if (access !== TargetAccess.On) return TargetPrompt.None;
  if (settings.askAim) return TargetPrompt.PickAim;

  const worthIt =
    advice !== null &&
    worthSuggesting(advice.suggestion, settings.calorieTarget) &&
    settings.lastSuggestionWeek !== week;
  return worthIt ? TargetPrompt.Suggestion : TargetPrompt.None;
}

export function targetNote({
  prompt,
  settings,
  advice,
  holding,
  week,
}: {
  prompt: TargetPrompt;
  settings: PromptSettings;
  advice: TargetAdvice | null;
  holding: boolean;
  week: string;
}): TargetNote {
  const asking = prompt === TargetPrompt.Suggestion || settings.askAim;
  if (!advice || asking || holding) return TargetNote.None;
  if (advice.heldBack) return TargetNote.CutHeldBack;

  const answered =
    settings.lastSuggestionWeek === week &&
    worthSuggesting(advice.suggestion, settings.calorieTarget);
  return answered ? TargetNote.NextWeek : TargetNote.Fits;
}
