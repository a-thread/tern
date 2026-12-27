import type { SubscriptionStatus } from './models/subscription';
import type { PendingMove } from './pendingMove';
import type { PurchasesApi } from './purchasesApi';
import { statusFrom } from './revenuecatStatus';

/** Follows the account in and out, taking a purchase made on the phone with it. */
export function revenueCatSignIn(api: PurchasesApi, pending: PendingMove) {
  const phoneHasPlus = async () =>
    (await api.isAnonymous()) && statusFrom(await api.getCustomerInfo()).active;
  const note = (e: unknown) =>
    console.warn('Could not keep track of the purchase to move', e);
  /** Whether a purchase made on the phone still has to move to this account. Ask before logIn. */
  const hasPurchaseToMove = async (userId: string) => {
    const onPhone = await phoneHasPlus().catch((e) => {
      // Signing in matters more than moving a purchase.
      console.warn('Could not check for a purchase on the phone', e);
      return false;
    });
    // Kept, since after logIn the phone no longer looks like it holds one.
    if (onPhone) await pending.set(userId).catch(note);
    return onPhone || (await pending.get().catch(() => null)) === userId;
  };
  const movePurchase = async (account: SubscriptionStatus) => {
    try {
      const { customerInfo } = await api.syncPurchasesForResult();
      await pending.clear().catch(note);
      return statusFrom(customerInfo);
    } catch (e) {
      console.warn('Could not move the purchase to the account', e);
      // Without Plus of its own, "no Plus" would be a guess about someone who paid.
      if (account.active) return account;
      throw e;
    }
  };
  const signIn = async (userId: string) => {
    // RevenueCat doesn't always carry a phone purchase into an account it already knows.
    const move = await hasPurchaseToMove(userId);
    const account = statusFrom((await api.logIn(userId)).customerInfo);
    // Moved even if the account has Plus, or the phone's subscription is lost when that ends.
    return move ? movePurchase(account) : account;
  };
  const signOut = async () =>
    // Logging out an anonymous user is an error in RevenueCat; there's nothing to undo.
    statusFrom(
      (await api.isAnonymous())
        ? await api.getCustomerInfo()
        : await api.logOut(),
    );
  return (userId: string | null) => (userId ? signIn(userId) : signOut());
}
