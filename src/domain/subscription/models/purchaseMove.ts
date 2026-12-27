import type { SubscriptionStatus } from './subscription';

/** The account a phone purchase still has to move to, kept until the store takes it. */
export interface PendingMove {
  get(): Promise<string | null>;
  set(userId: string): Promise<void>;
  clear(): Promise<void>;
}

/** What moving a purchase needs from the store. */
export interface PurchaseAccount {
  /** Plus was bought on this phone without signing in. */
  phoneHasPlus(): Promise<boolean>;
  logIn(userId: string): Promise<SubscriptionStatus>;
  /** Sends the phone's receipt again, for the signed-in account. */
  resendPurchase(): Promise<SubscriptionStatus>;
}

const note = (e: unknown) =>
  console.warn('Could not keep track of the purchase to move', e);

/** Signs in, taking along a purchase made on the phone. */
export async function signInWithPurchase(
  account: PurchaseAccount,
  pending: PendingMove,
  userId: string,
): Promise<SubscriptionStatus> {
  const onPhone = await account.phoneHasPlus().catch((e) => {
    // Signing in matters more than moving a purchase.
    console.warn('Could not check for a purchase on the phone', e);
    return false;
  });
  // Noted first: after logIn the phone no longer looks like it holds one.
  if (onPhone) await pending.set(userId).catch(note);
  const owed = onPhone || (await pending.get().catch(() => null)) === userId;
  const status = await account.logIn(userId);
  if (!owed) return status;
  // Moved even if the account has Plus, or the phone's subscription is lost when that ends.
  try {
    const moved = await account.resendPurchase();
    await pending.clear().catch(note);
    return moved;
  } catch (e) {
    console.warn('Could not move the purchase to the account', e);
    // Without Plus of its own, "no Plus" would be a guess about someone who paid.
    if (status.active) return status;
    throw e;
  }
}
