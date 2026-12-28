import {
  Subscriptions,
  SubscriptionConfig,
  type SubscriptionStatus,
} from './models/subscription';
import type { CustomerInfo } from './purchasesApi';

export function statusFrom(info: CustomerInfo): SubscriptionStatus {
  const plus = info.entitlements.active[SubscriptionConfig.ENTITLEMENT];
  if (!plus?.isActive) return Subscriptions.NO_SUBSCRIPTION;
  const supporter =
    info.entitlements.active[SubscriptionConfig.SUPPORTER_ENTITLEMENT];
  return {
    active: true,
    renews: plus.willRenew,
    expiresAt: plus.expirationDate,
    supporter: Boolean(supporter?.isActive),
    ...(plus.periodType === 'TRIAL' && plus.expirationDate
      ? { trialEndsAt: plus.expirationDate }
      : {}),
  };
}
