import type { PurchasesApi } from './purchasesApi';
import { statusFrom } from './revenuecatStatus';

/** Follows the account in and out. */
export function revenueCatSignIn(api: PurchasesApi) {
  return async (userId: string | null) => {
    if (userId) return statusFrom((await api.logIn(userId)).customerInfo);
    // Logging out an anonymous user is an error in RevenueCat; there's nothing to undo.
    if (await api.isAnonymous()) return statusFrom(await api.getCustomerInfo());
    return statusFrom(await api.logOut());
  };
}
