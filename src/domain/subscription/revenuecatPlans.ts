import {
  Plan,
  type PlanOption,
  SubscriptionConfig,
  Tier,
  type Trial,
} from './models/subscription';
import type { PurchasesApi, StorePackage } from './purchasesApi';
import { loadTrials } from './revenuecatTrials';

class RevenueCatPlans {
  static readonly PLANS: Record<string, Plan> = {
    MONTHLY: Plan.Monthly,
    ANNUAL: Plan.Annual,
  };
  // Tern Plus is a subscription only. A lifetime package left in the offering is never shown.
  static readonly NOT_OFFERED = new Set(['LIFETIME']);
}

/** Supporter is a custom yearly package; founding pricing is Plus-only. */
const optionFrom = (
  pkg: StorePackage,
  founding: boolean,
  trial: Trial | undefined,
): PlanOption => {
  const supporter = pkg.identifier === SubscriptionConfig.SUPPORTER_PACKAGE;
  const plan = supporter
    ? Plan.Annual
    : (RevenueCatPlans.PLANS[pkg.packageType] ?? Plan.Other);
  return {
    id: pkg.identifier,
    plan,
    tier: supporter ? Tier.Supporter : Tier.Plus,
    founding: founding && !supporter && plan === Plan.Annual,
    price: pkg.product.priceString,
    amount: pkg.product.price,
    currency: pkg.product.currencyCode,
    ...(trial ? { trial } : {}),
  };
};

/** What the current offering sells as Tern Plus. */
async function offering(api: PurchasesApi) {
  const current = (await api.getOfferings()).current;
  return {
    packages: (current?.availablePackages ?? []).filter(
      (p) => !RevenueCatPlans.NOT_OFFERED.has(p.packageType),
    ),
    founding:
      current?.metadata?.[SubscriptionConfig.FOUNDING_METADATA] === true,
  };
}

export async function loadPlans(api: PurchasesApi): Promise<PlanOption[]> {
  const { packages, founding } = await offering(api);
  const free = await loadTrials(api, packages);
  return packages.map((p, i) => optionFrom(p, founding, free[i]));
}

export const findPlan = async (api: PurchasesApi, id: string) =>
  (await offering(api)).packages.find((p) => p.identifier === id);
