import { Platform } from 'react-native';

import { createRevenueCatTipJarRepository } from '../tip-jar/tipJar.revenuecat';
import type { TipJarRepository } from '../tip-jar/tipJar.repository';
import type { PendingMove } from './models/purchaseMove';
import { storedPendingMove } from './pendingMove';
import type { CustomerInfo, PurchasesApi } from './purchasesApi';
import { findPlan, loadPlans } from './revenuecatPlans';
import { revenueCatSignIn } from './revenuecatSignIn';
import { statusFrom } from './revenuecatStatus';
import type { SubscriptionRepository } from './subscription.repository';

/** Tern Plus through RevenueCat, which handles Google Play Billing and the App Store. */
export function createRevenueCatSubscriptionRepository(
  api: PurchasesApi,
  apiKey: string,
  pending: PendingMove = storedPendingMove,
): SubscriptionRepository {
  api.configure({ apiKey });

  return {
    status: async () => statusFrom(await api.getCustomerInfo()),
    plans: () => loadPlans(api),
    async purchase(id) {
      const pkg = await findPlan(api, id);
      if (!pkg) throw new Error(`No plan ${id}`);
      try {
        return statusFrom((await api.purchasePackage(pkg)).customerInfo);
      } catch (error) {
        // Backing out of the store's sheet is a choice, not a failure.
        if ((error as { userCancelled?: boolean }).userCancelled) return null;
        throw error;
      }
    },
    restore: async () => statusFrom(await api.restorePurchases()),
    identify: revenueCatSignIn(api, pending),
    onChange(listener) {
      const handle = (info: CustomerInfo) => listener(statusFrom(info));
      api.addCustomerInfoUpdateListener(handle);
      return () => {
        api.removeCustomerInfoUpdateListener(handle);
      };
    },
  };
}

/** Null without a RevenueCat key for this platform. Needs a dev build. */
export function createStoreRepositories(): {
  subscription: SubscriptionRepository;
  tipJar: TipJarRepository;
} | null {
  // Written out in full so Expo can inline them.
  const apiKey =
    Platform.OS === 'ios'
      ? process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY
      : process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY;
  if (!apiKey) return null;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const Purchases = require('react-native-purchases').default as PurchasesApi;
  return {
    // First, since it configures the SDK both use.
    subscription: createRevenueCatSubscriptionRepository(Purchases, apiKey),
    tipJar: createRevenueCatTipJarRepository(Purchases),
  };
}
