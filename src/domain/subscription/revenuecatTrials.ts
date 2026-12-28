import { Platform } from 'react-native';

import { type Trial, TrialUnit } from './models/subscription';
import type { PurchasesApi, StorePackage } from './purchasesApi';

class RevenueCatTrials {
  /** `INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_ELIGIBLE`. */
  static readonly INTRO_ELIGIBLE = 2;
  static readonly TRIAL_UNITS: Record<string, TrialUnit> = {
    DAY: TrialUnit.Day,
    WEEK: TrialUnit.Week,
    MONTH: TrialUnit.Month,
    YEAR: TrialUnit.Year,
  };
}

/** A free intro period only: a discounted first period isn't a trial. */
function trialOf(product: StorePackage['product']): Trial | undefined {
  const intro = product.introPrice;
  if (!intro || intro.price !== 0) return undefined;
  const unit = RevenueCatTrials.TRIAL_UNITS[intro.periodUnit];
  const count = intro.periodNumberOfUnits * intro.cycles;
  return unit && count > 0 ? { count, unit } : undefined;
}

/** Each package's free trial, only where this person would actually get it. */
export async function loadTrials(api: PurchasesApi, offered: StorePackage[]) {
  const found = offered.map((p) => trialOf(p.product));
  if (Platform.OS !== 'ios' || !found.some(Boolean)) return found;
  const eligibility = await api
    .checkTrialOrIntroductoryPriceEligibility?.(
      offered.map((p) => p.product.identifier ?? ''),
    )
    .catch((e) => {
      console.warn('Could not check trial eligibility', e);
      return undefined;
    });
  // Unsure means no promise of a free trial.
  return found.map((trial, i) =>
    eligibility?.[offered[i].product.identifier ?? '']?.status ===
    RevenueCatTrials.INTRO_ELIGIBLE
      ? trial
      : undefined,
  );
}
