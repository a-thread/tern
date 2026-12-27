import { Platform } from 'react-native';

import {
  Plan,
  SubscriptionConfig,
  Tier,
  TipResult,
  TrialUnit,
} from './models/subscription';
import type { PurchasesApi } from './purchasesApi';
import { statusFrom } from './revenuecatStatus';
import { createRevenueCatSubscriptionRepository } from './subscription.revenuecat';

type Entitlement = {
  isActive: boolean;
  willRenew: boolean;
  expirationDate: string | null;
  periodType?: string;
};

const info = (active: boolean, willRenew = true) => {
  const entitlements: Record<string, Entitlement> = {};
  if (active) {
    entitlements[SubscriptionConfig.ENTITLEMENT] = {
      isActive: true,
      willRenew,
      expirationDate: '2027-10-20T00:00:00Z',
    };
  }
  return { entitlements: { active: entitlements } };
};

const pkg = (identifier: string, packageType: string, priceString: string) => ({
  identifier,
  packageType,
  product: {
    priceString,
    price: Number(priceString.slice(1)),
    currencyCode: 'USD',
  },
});

function fakeApi(overrides: Partial<PurchasesApi> = {}) {
  const api: jest.Mocked<PurchasesApi> = {
    configure: jest.fn(),
    getCustomerInfo: jest.fn().mockResolvedValue(info(false)),
    getOfferings: jest.fn().mockResolvedValue({
      current: {
        availablePackages: [
          pkg('$rc_monthly', 'MONTHLY', '$3.99'),
          pkg('$rc_annual', 'ANNUAL', '$29.99'),
          pkg('$rc_lifetime', 'LIFETIME', '$59.99'),
          pkg('weekend', 'CUSTOM', '$1.00'),
        ],
      },
    }),
    purchasePackage: jest.fn().mockResolvedValue({ customerInfo: info(true) }),
    restorePurchases: jest.fn().mockResolvedValue(info(false)),
    syncPurchasesForResult: jest
      .fn()
      .mockResolvedValue({ customerInfo: info(true) }),
    logIn: jest.fn().mockResolvedValue({ customerInfo: info(true) }),
    logOut: jest.fn().mockResolvedValue(info(false)),
    isAnonymous: jest.fn().mockResolvedValue(false),
    addCustomerInfoUpdateListener: jest.fn(),
    removeCustomerInfoUpdateListener: jest.fn().mockReturnValue(true),
    ...overrides,
  } as jest.Mocked<PurchasesApi>;
  return api;
}

describe('RevenueCat subscription repository', () => {
  it('configures the SDK with the key once', () => {
    const api = fakeApi();
    createRevenueCatSubscriptionRepository(api, 'goog_key');
    expect(api.configure).toHaveBeenCalledWith({ apiKey: 'goog_key' });
  });

  it('reads Plus from the entitlement, and nothing else', async () => {
    const api = fakeApi({
      getCustomerInfo: jest.fn().mockResolvedValue(info(true, false)),
    });
    expect(
      await createRevenueCatSubscriptionRepository(api, 'k').status(),
    ).toEqual({
      active: true,
      renews: false,
      expiresAt: '2027-10-20T00:00:00Z',
      supporter: false,
    });
  });

  it('reads Supporter from its own entitlement, beside Plus', async () => {
    const supporterInfo = info(true);
    supporterInfo.entitlements.active[
      SubscriptionConfig.SUPPORTER_ENTITLEMENT
    ] = {
      isActive: true,
      willRenew: true,
      expirationDate: '2027-10-20T00:00:00Z',
    };
    const api = fakeApi({
      getCustomerInfo: jest.fn().mockResolvedValue(supporterInfo),
    });
    expect(
      (await createRevenueCatSubscriptionRepository(api, 'k').status())
        .supporter,
    ).toBe(true);
  });

  it("offers the current offering's subscriptions as plans, never a lifetime one", async () => {
    const plans = await createRevenueCatSubscriptionRepository(
      fakeApi(),
      'k',
    ).plans();
    const option = (id: string, plan: Plan, price: string, amount: number) => ({
      id,
      plan,
      tier: Tier.Plus,
      founding: false,
      price,
      amount,
      currency: 'USD',
    });
    expect(plans).toEqual([
      option('$rc_monthly', Plan.Monthly, '$3.99', 3.99),
      option('$rc_annual', Plan.Annual, '$29.99', 29.99),
      option('weekend', Plan.Other, '$1.00', 1),
    ]);
  });

  it('sells Supporter as a yearly plan of its own tier', async () => {
    const api = fakeApi({
      getOfferings: jest.fn().mockResolvedValue({
        current: {
          availablePackages: [
            pkg(SubscriptionConfig.SUPPORTER_PACKAGE, 'CUSTOM', '$59.99'),
          ],
        },
      }),
    });
    const [supporter] = await createRevenueCatSubscriptionRepository(
      api,
      'k',
    ).plans();
    expect(supporter).toMatchObject({
      plan: Plan.Annual,
      tier: Tier.Supporter,
    });
  });

  it('marks only Plus yearly as founding, and only while the offering says so', async () => {
    const packages = [
      pkg('$rc_monthly', 'MONTHLY', '$4.99'),
      pkg('$rc_annual', 'ANNUAL', '$29.99'),
      pkg(SubscriptionConfig.SUPPORTER_PACKAGE, 'CUSTOM', '$59.99'),
    ];
    const withMetadata = (metadata?: Record<string, unknown>) =>
      fakeApi({
        getOfferings: jest.fn().mockResolvedValue({
          current: { availablePackages: packages, metadata },
        }),
      });
    const founding = await createRevenueCatSubscriptionRepository(
      withMetadata({ [SubscriptionConfig.FOUNDING_METADATA]: true }),
      'k',
    ).plans();
    expect(founding.map((p) => p.founding)).toEqual([false, true, false]);
    const after = await createRevenueCatSubscriptionRepository(
      withMetadata(),
      'k',
    ).plans();
    expect(after.some((p) => p.founding)).toBe(false);
  });

  describe('the tip jar', () => {
    const withTips = (overrides: Partial<PurchasesApi> = {}) =>
      fakeApi({
        getOfferings: jest.fn().mockResolvedValue({
          current: {
            availablePackages: [pkg('$rc_annual', 'ANNUAL', '$39.99')],
          },
          all: {
            [SubscriptionConfig.TIPS_OFFERING]: {
              availablePackages: [
                pkg('tip_large', 'CUSTOM', '$9.99'),
                pkg('tip_small', 'CUSTOM', '$2.99'),
              ],
            },
          },
        }),
        ...overrides,
      });

    it('reads the tips offering, smallest first, apart from the plans', async () => {
      const repo = createRevenueCatSubscriptionRepository(withTips(), 'k');
      expect((await repo.tips()).map((t) => t.id)).toEqual([
        'tip_small',
        'tip_large',
      ]);
      expect((await repo.plans()).map((p) => p.id)).toEqual(['$rc_annual']);
    });

    it('has no tips when there is no tips offering', async () => {
      expect(
        await createRevenueCatSubscriptionRepository(fakeApi(), 'k').tips(),
      ).toEqual([]);
    });

    it('buys a tip, and treats backing out as a choice', async () => {
      const api = withTips();
      const repo = createRevenueCatSubscriptionRepository(api, 'k');
      expect(await repo.tip('tip_small')).toBe(TipResult.Paid);
      expect(api.purchasePackage).toHaveBeenCalledWith(
        pkg('tip_small', 'CUSTOM', '$2.99'),
      );
      api.purchasePackage.mockRejectedValueOnce({ userCancelled: true });
      expect(await repo.tip('tip_small')).toBe(TipResult.Cancelled);
    });

    it('treats a payment the store is holding as pending, not a failure', async () => {
      const api = withTips();
      const repo = createRevenueCatSubscriptionRepository(api, 'k');
      api.purchasePackage.mockRejectedValueOnce({
        code: '20',
        userCancelled: false,
      });
      expect(await repo.tip('tip_small')).toBe(TipResult.Pending);
      api.purchasePackage.mockRejectedValueOnce({ code: '2' });
      await expect(repo.tip('tip_small')).rejects.toEqual({ code: '2' });
    });

    it('will not sell a plan as a tip', async () => {
      await expect(
        createRevenueCatSubscriptionRepository(withTips(), 'k').tip(
          '$rc_annual',
        ),
      ).rejects.toThrow('No tip $rc_annual');
    });
  });

  it('will not buy a lifetime package, even by id', async () => {
    await expect(
      createRevenueCatSubscriptionRepository(fakeApi(), 'k').purchase(
        '$rc_lifetime',
      ),
    ).rejects.toThrow('No plan $rc_lifetime');
  });

  it('offers nothing when there is no current offering', async () => {
    const api = fakeApi({
      getOfferings: jest.fn().mockResolvedValue({ current: null }),
    });
    expect(
      await createRevenueCatSubscriptionRepository(api, 'k').plans(),
    ).toEqual([]);
  });

  it('buys the chosen package and returns the new status', async () => {
    const api = fakeApi();
    const status = await createRevenueCatSubscriptionRepository(
      api,
      'k',
    ).purchase('$rc_annual');
    expect(api.purchasePackage).toHaveBeenCalledWith(
      pkg('$rc_annual', 'ANNUAL', '$29.99'),
    );
    expect(status?.active).toBe(true);
  });

  it('treats backing out of the store sheet as a choice, not a failure', async () => {
    const api = fakeApi({
      purchasePackage: jest.fn().mockRejectedValue({ userCancelled: true }),
    });
    expect(
      await createRevenueCatSubscriptionRepository(api, 'k').purchase(
        '$rc_annual',
      ),
    ).toBeNull();
  });

  it('passes a real store failure on', async () => {
    const api = fakeApi({
      purchasePackage: jest
        .fn()
        .mockRejectedValue(new Error('Billing unavailable')),
    });
    await expect(
      createRevenueCatSubscriptionRepository(api, 'k').purchase('$rc_annual'),
    ).rejects.toThrow('Billing unavailable');
  });

  it('ties purchases to the account on sign-in, and lets go on sign-out', async () => {
    const api = fakeApi();
    const repo = createRevenueCatSubscriptionRepository(api, 'k');
    expect((await repo.identify('user-1')).active).toBe(true);
    expect(api.logIn).toHaveBeenCalledWith('user-1');
    await repo.identify(null);
    expect(api.logOut).toHaveBeenCalled();
  });

  it('does not log out a phone that was never signed in', async () => {
    const api = fakeApi({ isAnonymous: jest.fn().mockResolvedValue(true) });
    await createRevenueCatSubscriptionRepository(api, 'k').identify(null);
    expect(api.logOut).not.toHaveBeenCalled();
    expect(api.getCustomerInfo).toHaveBeenCalled();
  });

  it('reports status changes and stops when unsubscribed', () => {
    const api = fakeApi();
    const listener = jest.fn();
    const stop = createRevenueCatSubscriptionRepository(api, 'k').onChange(
      listener,
    );
    const handle = api.addCustomerInfoUpdateListener.mock.calls[0][0];
    handle(info(true));
    expect(listener).toHaveBeenCalledWith(
      expect.objectContaining({ active: true }),
    );
    stop();
    expect(api.removeCustomerInfoUpdateListener).toHaveBeenCalledWith(handle);
  });
});

describe('free trials', () => {
  const monthFree = (price = 0) => ({
    ...pkg('$rc_annual', 'ANNUAL', '$39.99'),
    product: {
      ...pkg('$rc_annual', 'ANNUAL', '$39.99').product,
      identifier: 'plus_yearly',
      introPrice: {
        price,
        periodUnit: 'MONTH',
        periodNumberOfUnits: 1,
        cycles: 1,
      },
    },
  });
  const repoFor = (
    intro: ReturnType<typeof monthFree>,
    extra: Partial<PurchasesApi> = {},
  ) =>
    createRevenueCatSubscriptionRepository(
      fakeApi({
        getOfferings: jest
          .fn()
          .mockResolvedValue({ current: { availablePackages: [intro] } }),
        ...extra,
      }),
      'k',
    );
  const eligible = (status: number) => ({
    checkTrialOrIntroductoryPriceEligibility: jest
      .fn()
      .mockResolvedValue({ plus_yearly: { status } }),
  });

  afterEach(() => jest.restoreAllMocks());
  const onPlatform = (os: string) =>
    jest.replaceProperty(Platform, 'OS', os as typeof Platform.OS);

  it('is read from the store product on Android', async () => {
    onPlatform('android');
    const [plan] = await repoFor(monthFree()).plans();
    expect(plan.trial).toEqual({ count: 1, unit: TrialUnit.Month });
  });

  it('is not a discounted first period', async () => {
    onPlatform('android');
    const [plan] = await repoFor(monthFree(0.99)).plans();
    expect(plan.trial).toBeUndefined();
  });

  it('on iPhone is promised only to someone eligible', async () => {
    onPlatform('ios');
    const [yes] = await repoFor(monthFree(), eligible(2)).plans();
    expect(yes.trial).toBeDefined();
    const [no] = await repoFor(monthFree(), eligible(1)).plans();
    expect(no.trial).toBeUndefined();
    const [unsure] = await repoFor(monthFree()).plans();
    expect(unsure.trial).toBeUndefined();
  });

  it('says when a running trial ends', () => {
    const trial = info(true);
    trial.entitlements.active[SubscriptionConfig.ENTITLEMENT].periodType =
      'TRIAL';
    expect(statusFrom(trial).trialEndsAt).toBe('2027-10-20T00:00:00Z');
    expect(statusFrom(info(true)).trialEndsAt).toBeUndefined();
  });
});

describe('signing in after buying on the phone', () => {
  const pendingMove = (kept: string | null = null) => {
    let value = kept;
    return {
      get: jest.fn(async () => value),
      set: jest.fn(async (id: string) => {
        value = id;
      }),
      clear: jest.fn(async () => {
        value = null;
      }),
    };
  };
  const anonymousWithPlus = (account = false) =>
    fakeApi({
      isAnonymous: jest.fn().mockResolvedValue(true),
      getCustomerInfo: jest.fn().mockResolvedValue(info(true)),
      logIn: jest.fn().mockResolvedValue({ customerInfo: info(account) }),
    });
  const signIn = (api: PurchasesApi, pending: ReturnType<typeof pendingMove>) =>
    createRevenueCatSubscriptionRepository(api, 'k', pending).identify('me');

  it('moves the purchase to an account that did not have it', async () => {
    const api = anonymousWithPlus();
    const pending = pendingMove();
    expect((await signIn(api, pending)).active).toBe(true);
    expect(api.syncPurchasesForResult).toHaveBeenCalled();
    expect(pending.clear).toHaveBeenCalled();
  });

  it('moves it even to an account with Plus of its own', async () => {
    const api = anonymousWithPlus(true);
    await signIn(api, pendingMove());
    expect(api.syncPurchasesForResult).toHaveBeenCalled();
  });

  it('calls a failed move unknown, and tries again next time', async () => {
    const pending = pendingMove();
    const api = anonymousWithPlus();
    api.syncPurchasesForResult.mockRejectedValueOnce(new Error('offline'));
    await expect(signIn(api, pending)).rejects.toThrow('offline');

    const later = fakeApi({
      logIn: jest.fn().mockResolvedValue({ customerInfo: info(false) }),
    });
    expect((await signIn(later, pending)).active).toBe(true);
    expect(later.syncPurchasesForResult).toHaveBeenCalled();
  });

  it("keeps the account's own Plus when the move fails", async () => {
    const api = anonymousWithPlus(true);
    api.syncPurchasesForResult.mockRejectedValueOnce(new Error('offline'));
    const pending = pendingMove();
    expect((await signIn(api, pending)).active).toBe(true);
    expect(pending.clear).not.toHaveBeenCalled();
  });

  it('leaves the receipt alone when the phone had no Plus', async () => {
    const api = fakeApi({
      isAnonymous: jest.fn().mockResolvedValue(true),
      logIn: jest.fn().mockResolvedValue({ customerInfo: info(false) }),
    });
    await signIn(api, pendingMove('someone-else'));
    expect(api.syncPurchasesForResult).not.toHaveBeenCalled();
  });
});
