import { Platform } from 'react-native';
import {
  NO_SUBSCRIPTION,
  Plan,
  type PlanOption,
  SubscriptionConfig,
  sortTips,
  type SubscriptionStatus,
  Tier,
  TipResult,
  type Trial,
  TrialUnit,
} from './models/subscription';
import type { SubscriptionRepository } from './subscription.repository';
import { type PendingMove, storedPendingMove } from './pendingMove';

/** What `react-native-purchases` rejects with; `code` is one of its `PURCHASES_ERROR_CODE`s. */
type PurchasesError = { userCancelled?: boolean; code?: string };
/** `PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR`, written out so the adapter tests without the native module. */
const PAYMENT_PENDING_ERROR = '20';

type Entitlement = {
  isActive: boolean;
  willRenew: boolean;
  expirationDate: string | null;
  periodType?: string;
};
type CustomerInfo = { entitlements: { active: Record<string, Entitlement> } };
type StorePackage = {
  identifier: string;
  packageType: string;
  product: {
    identifier?: string;
    priceString: string;
    price: number;
    currencyCode: string;
    /** On Android the store only sends it to people who can have it; iOS needs asking. */
    introPrice?: {
      price: number;
      periodUnit: string;
      periodNumberOfUnits: number;
      cycles: number;
    } | null;
  };
};

/** `INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_ELIGIBLE`. */
const INTRO_ELIGIBLE = 2;

/** Small on purpose so the adapter tests without the native module. */
export interface PurchasesApi {
  configure(options: { apiKey: string }): void;
  getCustomerInfo(): Promise<CustomerInfo>;
  getOfferings(): Promise<{
    current: {
      availablePackages: StorePackage[];
      /** Set in the RevenueCat dashboard; `founding: true` while the founding price is on sale. */
      metadata?: Record<string, unknown>;
    } | null;
    /** Every offering by its identifier: the tip jar is its own (`tips`). */
    all?: Record<string, { availablePackages: StorePackage[] }>;
  }>;
  purchasePackage(pkg: StorePackage): Promise<{ customerInfo: CustomerInfo }>;
  restorePurchases(): Promise<CustomerInfo>;
  /** Sends the store's receipt again, without restoring's sign-in prompt. Waits, unlike `syncPurchases`. */
  syncPurchasesForResult(): Promise<{ customerInfo: CustomerInfo }>;
  logIn(appUserID: string): Promise<{ customerInfo: CustomerInfo }>;
  logOut(): Promise<CustomerInfo>;
  isAnonymous(): Promise<boolean>;
  checkTrialOrIntroductoryPriceEligibility?(
    productIdentifiers: string[],
  ): Promise<Record<string, { status: number }>>;
  addCustomerInfoUpdateListener(listener: (info: CustomerInfo) => void): void;
  removeCustomerInfoUpdateListener(
    listener: (info: CustomerInfo) => void,
  ): boolean;
}

const PLANS: Record<string, Plan> = {
  MONTHLY: Plan.Monthly,
  ANNUAL: Plan.Annual,
};

// Tern Plus is a subscription only. A lifetime package left in the offering is never shown.
const NOT_OFFERED = new Set(['LIFETIME']);

export function statusFrom(info: CustomerInfo): SubscriptionStatus {
  const plus = info.entitlements.active[SubscriptionConfig.ENTITLEMENT];
  if (!plus?.isActive) return NO_SUBSCRIPTION;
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

const TRIAL_UNITS: Record<string, TrialUnit> = {
  DAY: TrialUnit.Day,
  WEEK: TrialUnit.Week,
  MONTH: TrialUnit.Month,
  YEAR: TrialUnit.Year,
};

/** A free intro period only: a discounted first period isn't a trial. */
function trialOf(product: StorePackage['product']): Trial | undefined {
  const intro = product.introPrice;
  if (!intro || intro.price !== 0) return undefined;
  const unit = TRIAL_UNITS[intro.periodUnit];
  const count = intro.periodNumberOfUnits * intro.cycles;
  return unit && count > 0 ? { count, unit } : undefined;
}

/** Supporter is a custom yearly package; founding pricing is Plus-only. */
const optionFrom = (
  pkg: StorePackage,
  founding: boolean,
  trial: Trial | undefined,
): PlanOption => {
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
    ...(trial ? { trial } : {}),
  };
};

/** Tern Plus through RevenueCat, which handles Google Play Billing and the App Store. */
export function createRevenueCatSubscriptionRepository(
  api: PurchasesApi,
  apiKey: string,
  pending: PendingMove = storedPendingMove,
): SubscriptionRepository {
  api.configure({ apiKey });

  const offering = async () => {
    const current = (await api.getOfferings()).current;
    return {
      packages: (current?.availablePackages ?? []).filter(
        (p) => !NOT_OFFERED.has(p.packageType),
      ),
      founding:
        current?.metadata?.[SubscriptionConfig.FOUNDING_METADATA] === true,
    };
  };
  const packages = async () => (await offering()).packages;
  /** Each package's free trial, only where this person would actually get it. */
  const trials = async (offered: StorePackage[]) => {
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
      INTRO_ELIGIBLE
        ? trial
        : undefined,
    );
  };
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
  const tipPackages = async () =>
    (await api.getOfferings()).all?.[SubscriptionConfig.TIPS_OFFERING]
      ?.availablePackages ?? [];

  return {
    status: async () => statusFrom(await api.getCustomerInfo()),
    async plans() {
      const { packages: offered, founding } = await offering();
      const free = await trials(offered);
      return offered.map((p, i) => optionFrom(p, founding, free[i]));
    },
    async purchase(id) {
      const pkg = (await packages()).find((p) => p.identifier === id);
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
    identify: (userId) => (userId ? signIn(userId) : signOut()),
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
export function createStoreSubscriptionRepository(): SubscriptionRepository | null {
  // Written out in full so Expo can inline them.
  const apiKey =
    Platform.OS === 'ios'
      ? process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY
      : process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY;
  if (!apiKey) return null;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const Purchases = require('react-native-purchases').default as PurchasesApi;
  return createRevenueCatSubscriptionRepository(Purchases, apiKey);
}
