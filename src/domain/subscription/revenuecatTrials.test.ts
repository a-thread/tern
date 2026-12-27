import { Platform } from 'react-native';

import { TrialUnit } from './models/subscription';
import type { PurchasesApi } from './purchasesApi';
import { loadTrials } from './revenuecatTrials';

const monthFree = (price = 0) => ({
  identifier: '$rc_annual',
  packageType: 'ANNUAL',
  product: {
    identifier: 'plus_yearly',
    priceString: '$39.99',
    price: 39.99,
    currencyCode: 'USD',
    introPrice: {
      price,
      periodUnit: 'MONTH',
      periodNumberOfUnits: 1,
      cycles: 1,
    },
  },
});

/** Only the eligibility call is used; 2 is the SDK's "eligible". */
const api = (status?: number) =>
  (status === undefined
    ? {}
    : {
        checkTrialOrIntroductoryPriceEligibility: async () => ({
          plus_yearly: { status },
        }),
      }) as unknown as PurchasesApi;

describe('loadTrials', () => {
  afterEach(() => jest.restoreAllMocks());
  const onPlatform = (os: string) =>
    jest.replaceProperty(Platform, 'OS', os as typeof Platform.OS);

  it('is read from the store product on Android', async () => {
    onPlatform('android');
    expect(await loadTrials(api(), [monthFree()])).toEqual([
      { count: 1, unit: TrialUnit.Month },
    ]);
  });

  it('is not a discounted first period', async () => {
    onPlatform('android');
    expect(await loadTrials(api(), [monthFree(0.99)])).toEqual([undefined]);
  });

  it('on iPhone is promised only to someone eligible', async () => {
    onPlatform('ios');
    const [yes] = await loadTrials(api(2), [monthFree()]);
    expect(yes).toBeDefined();
    const [no] = await loadTrials(api(1), [monthFree()]);
    expect(no).toBeUndefined();
    const [unsure] = await loadTrials(api(), [monthFree()]);
    expect(unsure).toBeUndefined();
  });
});
