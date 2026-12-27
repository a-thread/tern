import React from 'react';
import { AppState } from 'react-native';
import { act, render } from '@testing-library/react-native';

import { syncTrialReminder } from '@/domain/settings/trialReminderSync';
import { TrialReminderSync } from './TrialReminderSync';

let mockStatus: { active: boolean; renews: boolean; trialEndsAt?: string };
jest.mock('@/domain/subscription/SubscriptionContext', () => ({
  useSubscription: () => ({ status: mockStatus }),
}));
jest.mock('@/domain/settings/trialReminderSync', () => ({
  syncTrialReminder: jest.fn(async () => undefined),
}));

const sync = jest.mocked(syncTrialReminder);
const ENDS = '2027-01-20T12:00:00Z';

describe('TrialReminderSync', () => {
  beforeEach(() => sync.mockClear());
  afterEach(() => jest.restoreAllMocks());

  it('schedules for a trial that will renew', () => {
    mockStatus = { active: true, renews: true, trialEndsAt: ENDS };
    render(<TrialReminderSync />);
    expect(sync).toHaveBeenCalledWith(ENDS);
  });

  it('clears it once the trial is cancelled', () => {
    mockStatus = { active: true, renews: false, trialEndsAt: ENDS };
    render(<TrialReminderSync />);
    expect(sync).toHaveBeenCalledWith(null);
  });

  it('leaves it alone when the store does not report Plus', () => {
    mockStatus = { active: false, renews: false };
    render(<TrialReminderSync />);
    expect(sync).not.toHaveBeenCalled();
  });

  it('tries again when the app comes back to the front', () => {
    const listen = jest.spyOn(AppState, 'addEventListener');
    // Already a mock, so it still holds the earlier renders' listeners.
    listen.mockClear();
    mockStatus = { active: true, renews: true, trialEndsAt: ENDS };
    render(<TrialReminderSync />);
    act(() => listen.mock.calls[0][1]('active'));
    expect(sync).toHaveBeenCalledTimes(2);
  });
});
