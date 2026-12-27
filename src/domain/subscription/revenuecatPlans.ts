import {
  Plan,
  type PlanOption,
  SubscriptionConfig,
  Tier,
} from './models/subscription';
import type { PurchasesApi, StorePackage } from './purchasesApi';

const PLANS: Record<string, Plan> = {
  MONTHLY: Plan.Monthly,
  ANNUAL: Plan.Annual,
};

// Tern Plus is a subscription only. A lifetime package left in the offering is never shown.
const NOT_OFFERED = new Set(['LIFETIME']);

/** Supporter is a custom yearly package; founding pricing is Plus-only. */
const optionFrom = (pkg: StorePackage, founding: boolean): PlanOption => {
  const supporter = pkg.identifier === SubscriptionConfig.SUPPORTER_PACKAGE;
  const plan = supporter ? Plan.Annual : (PLANS[pkg.packageType] ?? Plan.Other);
  return {
    id: pkg.identifier,
    plan,
    tier: supporter ? Tier.Supporter : Tier.Plus,
    founding: founding && !supporter && plan === Plan.Annual,
    price: pkg.product.priceString,
    amount: pkg.product.price,
    currency: pkg.product.currencyCode,
  };
};

/** What the current offering sells as Tern Plus. */
async function offering(api: PurchasesApi) {
  const current = (await api.getOfferings()).current;
  return {
    packages: (current?.availablePackages ?? []).filter(
      (p) => !NOT_OFFERED.has(p.packageType),
    ),
    founding:
      current?.metadata?.[SubscriptionConfig.FOUNDING_METADATA] === true,
  };
}

export async function loadPlans(api: PurchasesApi): Promise<PlanOption[]> {
  const { packages, founding } = await offering(api);
  return packages.map((p) => optionFrom(p, founding));
}

export const findPlan = async (api: PurchasesApi, id: string) =>
  (await offering(api)).packages.find((p) => p.identifier === id);
