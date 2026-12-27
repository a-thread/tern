import {
  type PendingMove,
  type PurchaseAccount,
  signInWithPurchase,
} from './models/purchaseMove';
import type { PurchasesApi } from './purchasesApi';
import { statusFrom } from './revenuecatStatus';

/** Follows the account in and out. */
export function revenueCatSignIn(api: PurchasesApi, pending: PendingMove) {
  // RevenueCat doesn't always carry a phone purchase into an account it already knows.
  const account: PurchaseAccount = {
    phoneHasPlus: async () =>
      (await api.isAnonymous()) &&
      statusFrom(await api.getCustomerInfo()).active,
    logIn: async (userId) => statusFrom((await api.logIn(userId)).customerInfo),
    resendPurchase: async () =>
      statusFrom((await api.syncPurchasesForResult()).customerInfo),
  };
  const signOut = async () =>
    // Logging out an anonymous user is an error in RevenueCat; there's nothing to undo.
    statusFrom(
      (await api.isAnonymous())
        ? await api.getCustomerInfo()
        : await api.logOut(),
    );
  return (userId: string | null) =>
    userId ? signInWithPurchase(account, pending, userId) : signOut();
}
