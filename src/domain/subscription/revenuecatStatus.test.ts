import { SubscriptionConfig } from './models/subscription';
import { statusFrom } from './revenuecatStatus';

const plus = (periodType?: string) => ({
  entitlements: {
    active: {
      [SubscriptionConfig.ENTITLEMENT]: {
        isActive: true,
        willRenew: true,
        expirationDate: '2027-10-20T00:00:00Z',
        periodType,
      },
    },
  },
});

describe('statusFrom', () => {
  it('says when a running trial ends', () => {
    expect(statusFrom(plus('TRIAL')).trialEndsAt).toBe('2027-10-20T00:00:00Z');
    expect(statusFrom(plus()).trialEndsAt).toBeUndefined();
  });
});
