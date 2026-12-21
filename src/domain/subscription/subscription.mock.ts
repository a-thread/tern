import { NO_SUBSCRIPTION } from './models/subscription';

/** For tests of things that only ask whether Plus is on. Set `active` to try without it. */
export const mockPlus = { active: true };

/** Stands in for `SubscriptionContext` in a `jest.mock` factory. */
export const subscriptionContextMock = {
  useSubscription: () => ({
    ready: true,
    active: mockPlus.active,
    unlocked: mockPlus.active,
    locked: !mockPlus.active,
    supporter: false,
    checkedFor: null,
    known: true,
    status: NO_SUBSCRIPTION,
    plans: [],
    refreshPlans: async () => {},
    tips: [],
  }),
};
