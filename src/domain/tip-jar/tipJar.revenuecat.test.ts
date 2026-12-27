import {
  SubscriptionConfig,
  TipResult,
} from '../subscription/models/subscription';
import type { PurchasesApi } from '../subscription/purchasesApi';
import { createRevenueCatTipJarRepository } from './tipJar.revenuecat';

const pkg = (identifier: string, packageType: string, priceString: string) => ({
  identifier,
  packageType,
  product: {
    priceString,
    price: Number(priceString.slice(1)),
    currencyCode: 'USD',
  },
});

/** Only what the tip jar calls. */
const fakeApi = (overrides: Partial<PurchasesApi> = {}) =>
  ({
    getOfferings: jest.fn().mockResolvedValue({ current: null }),
    purchasePackage: jest.fn().mockResolvedValue({}),
    ...overrides,
  }) as jest.Mocked<PurchasesApi>;

describe('RevenueCat tip jar', () => {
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

  it('reads the tips offering, apart from the plans', async () => {
    const repo = createRevenueCatTipJarRepository(withTips());
    expect((await repo.tips()).map((t) => t.id)).toEqual([
      'tip_small',
      'tip_large',
    ]);
  });

  it('has no tips when there is no tips offering', async () => {
    expect(await createRevenueCatTipJarRepository(fakeApi()).tips()).toEqual(
      [],
    );
  });

  it('buys a tip, and treats backing out as a choice', async () => {
    const api = withTips();
    const repo = createRevenueCatTipJarRepository(api);
    expect(await repo.tip('tip_small')).toBe(TipResult.Paid);
    expect(api.purchasePackage).toHaveBeenCalledWith(
      pkg('tip_small', 'CUSTOM', '$2.99'),
    );
    api.purchasePackage.mockRejectedValueOnce({ userCancelled: true });
    expect(await repo.tip('tip_small')).toBe(TipResult.Cancelled);
  });

  it('treats a payment the store is holding as pending, not a failure', async () => {
    const api = withTips();
    const repo = createRevenueCatTipJarRepository(api);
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
      createRevenueCatTipJarRepository(withTips()).tip('$rc_annual'),
    ).rejects.toThrow('No tip $rc_annual');
  });
});
