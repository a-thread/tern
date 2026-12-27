import {
  SubscriptionConfig,
  sortTips,
  TipResult,
} from '../subscription/models/subscription';
import type { PurchasesApi } from '../subscription/purchasesApi';
import type { TipJarRepository } from './tipJar.repository';

/** What `react-native-purchases` rejects with; `code` is one of its `PURCHASES_ERROR_CODE`s. */
type PurchasesError = { userCancelled?: boolean; code?: string };
/** `PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR`, written out so the adapter tests without the native module. */
const PAYMENT_PENDING_ERROR = '20';

/** The tip jar: one-off purchases that unlock nothing. */
export function createRevenueCatTipJarRepository(
  api: PurchasesApi,
): TipJarRepository {
  const tipPackages = async () =>
    (await api.getOfferings()).all?.[SubscriptionConfig.TIPS_OFFERING]
      ?.availablePackages ?? [];

  return {
    async tips() {
      return sortTips(
        (await tipPackages()).map((p) => ({
          id: p.identifier,
          price: p.product.priceString,
          amount: p.product.price,
          currency: p.product.currencyCode,
        })),
      );
    },
    async tip(id) {
      const pkg = (await tipPackages()).find((p) => p.identifier === id);
      if (!pkg) throw new Error(`No tip ${id}`);
      try {
        // A consumable: it can be bought again, and changes no entitlement.
        await api.purchasePackage(pkg);
        return TipResult.Paid;
      } catch (error) {
        const { userCancelled, code } = error as PurchasesError;
        if (userCancelled) return TipResult.Cancelled;
        // Google Play can hold a payment (a slow card, cash at a shop): it's not a failure.
        if (code === PAYMENT_PENDING_ERROR) return TipResult.Pending;
        throw error;
      }
    },
  };
}
