import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react-native';

import { Subscriptions, Plan } from './models/subscription';
import { createMemorySubscriptionRepository } from './subscription.repository';
import { SubscriptionProvider, useSubscription } from './SubscriptionContext';

function setup(
  repo = createMemorySubscriptionRepository(),
  userId: string | null = null,
  serverGrant?: () => Promise<boolean>,
) {
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <SubscriptionProvider repo={repo} userId={userId} serverGrant={serverGrant}>
      {children}
    </SubscriptionProvider>
  );
  return renderHook(() => useSubscription(), { wrapper });
}

describe('SubscriptionContext', () => {
  it('starts without Plus, with the plans yearly first', async () => {
    const { result } = setup();
    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(result.current.active).toBe(false);
    expect(result.current.plans[0].plan).toBe(Plan.Annual);
  });

  it('runs and offers nothing before the store has answered', () => {
    const { result } = setup();
    expect(result.current.unlocked).toBe(false);
    expect(result.current.locked).toBe(false);
  });

  it('locks Plus features once the store says there is none', async () => {
    const { result } = setup();
    await waitFor(() => expect(result.current.locked).toBe(true));
    expect(result.current.unlocked).toBe(false);
  });

  it('unlocks Plus features for a subscriber', async () => {
    const repo = createMemorySubscriptionRepository();
    jest
      .spyOn(repo, 'identify')
      .mockResolvedValue({ ...Subscriptions.NO_SUBSCRIPTION, active: true });
    const { result } = setup(repo);
    await waitFor(() => expect(result.current.unlocked).toBe(true));
    expect(result.current.locked).toBe(false);
  });

  it.each([null, 'someone'])(
    'lets Plus features run when the check fails (account: %s)',
    async (userId) => {
      jest.spyOn(console, 'warn').mockImplementation(() => {});
      const repo = createMemorySubscriptionRepository();
      jest.spyOn(repo, 'identify').mockRejectedValue(new Error('down'));
      const { result } = setup(repo, userId);
      await waitFor(() => expect(result.current.checkedFor).toBe(userId));
      expect(result.current.unlocked).toBe(true);
      expect(result.current.locked).toBe(false);
      jest.restoreAllMocks();
    },
  );

  it('does not ask for plans again before it knows who is asking', async () => {
    const repo = createMemorySubscriptionRepository();
    const plans = jest.spyOn(repo, 'plans');
    const { result } = setup(repo);
    await act(() => result.current.refreshPlans());
    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(plans).toHaveBeenCalledTimes(1);
    await act(() => result.current.refreshPlans());
    expect(plans).toHaveBeenCalledTimes(2);
  });

  it('drops a refresh that answers after the account has changed', async () => {
    const repo = createMemorySubscriptionRepository();
    const all = await repo.plans();
    let userId: string | null = null;
    const { result, rerender } = renderHook(() => useSubscription(), {
      wrapper: ({ children }: { children: React.ReactNode }) => (
        <SubscriptionProvider repo={repo} userId={userId}>
          {children}
        </SubscriptionProvider>
      ),
    });
    await waitFor(() => expect(result.current.ready).toBe(true));

    let answer: (plans: typeof all) => void = () => {};
    jest
      .spyOn(repo, 'plans')
      .mockImplementationOnce(() => new Promise((done) => (answer = done)))
      .mockResolvedValue(all.slice(0, 1));
    let refreshed = Promise.resolve();
    act(() => {
      refreshed = result.current.refreshPlans();
    });
    userId = 'someone-else';
    rerender({});
    await waitFor(() => expect(result.current.plans).toHaveLength(1));
    await act(async () => {
      answer(all);
      await refreshed;
    });
    expect(result.current.plans).toHaveLength(1);
  });

  it("never shows the last account's plans once the account has changed", async () => {
    const repo = createMemorySubscriptionRepository();
    let userId: string | null = null;
    const { result, rerender } = renderHook(() => useSubscription(), {
      wrapper: ({ children }: { children: React.ReactNode }) => (
        <SubscriptionProvider repo={repo} userId={userId}>
          {children}
        </SubscriptionProvider>
      ),
    });
    await waitFor(() => expect(result.current.ready).toBe(true));

    jest.spyOn(repo, 'plans').mockImplementation(() => new Promise(() => {}));
    userId = 'someone-else';
    rerender({});
    await waitFor(() => expect(result.current.checkedFor).toBe('someone-else'));
    expect(result.current.plans).toEqual([]);
    expect(result.current.ready).toBe(false);
  });

  it('turns Plus on once a plan is bought', async () => {
    const { result } = setup();
    await waitFor(() => expect(result.current.ready).toBe(true));
    let bought = false;
    await act(async () => {
      bought = await result.current.purchase(result.current.plans[0].id);
    });
    expect(bought).toBe(true);
    expect(result.current.active).toBe(true);
  });

  it('stays off when the person backs out of buying', async () => {
    const repo = createMemorySubscriptionRepository();
    repo.purchase = async () => null;
    const { result } = setup(repo);
    await waitFor(() => expect(result.current.ready).toBe(true));
    let bought = true;
    await act(async () => {
      bought = await result.current.purchase('sample_annual');
    });
    expect(bought).toBe(false);
    expect(result.current.active).toBe(false);
  });

  it('reads again when the store is slow to show a Supporter purchase', async () => {
    const repo = createMemorySubscriptionRepository();
    const plain = { active: true, renews: true, expiresAt: null };
    repo.purchase = async () => ({ ...plain, supporter: false });
    const status = jest
      .spyOn(repo, 'status')
      .mockResolvedValue({ ...plain, supporter: true });
    const { result } = setup(repo);
    await waitFor(() => expect(result.current.plans.length).toBe(3));
    await act(async () => {
      await result.current.purchase('sample_supporter');
    });
    expect(status).toHaveBeenCalledTimes(1);
    expect(result.current.supporter).toBe(true);
  });

  it('does not read again after buying plain Plus', async () => {
    const repo = createMemorySubscriptionRepository();
    const status = jest.spyOn(repo, 'status');
    const { result } = setup(repo);
    await waitFor(() => expect(result.current.ready).toBe(true));
    await act(async () => {
      await result.current.purchase('sample_annual');
    });
    expect(status).not.toHaveBeenCalled();
  });

  it("reads the signed-in account's status", async () => {
    const repo = createMemorySubscriptionRepository();
    const identify = jest
      .spyOn(repo, 'identify')
      .mockResolvedValue({ active: true, renews: true, expiresAt: null });
    const { result } = setup(repo, 'user-1');
    await waitFor(() => expect(result.current.active).toBe(true));
    expect(identify).toHaveBeenCalledWith('user-1');
  });

  it('counts Plus granted on the server when the store has no purchase', async () => {
    const repo = createMemorySubscriptionRepository();
    let listener: (s: {
      active: boolean;
      renews: boolean;
      expiresAt: null;
    }) => void = () => {};
    repo.onChange = (l) => {
      listener = l;
      return () => {};
    };
    const { result } = setup(repo, 'user-1', async () => true);
    await waitFor(() => expect(result.current.active).toBe(true));
    expect(result.current.known).toBe(true);
    // The store saying "no" later doesn't take a grant away.
    act(() => listener({ active: false, renews: false, expiresAt: null }));
    expect(result.current.active).toBe(true);
  });

  it('is lapsed only when the store and the server both say no', async () => {
    const { result } = setup(
      createMemorySubscriptionRepository(),
      'user-1',
      async () => false,
    );
    await waitFor(() => expect(result.current.checkedFor).toBe('user-1'));
    expect(result.current.active).toBe(false);
    expect(result.current.known).toBe(true);
  });

  it("treats a server that can't be reached as unknown, not lapsed", async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { result } = setup(
      createMemorySubscriptionRepository(),
      'user-1',
      async () => {
        throw new Error('offline');
      },
    );
    await waitFor(() => expect(result.current.checkedFor).toBe('user-1'));
    expect(result.current.known).toBe(false);
    warn.mockRestore();
  });

  it('does not ask the server when the store already has Plus', async () => {
    const serverGrant = jest.fn(async () => false);
    const repo = createMemorySubscriptionRepository({
      active: true,
      renews: true,
      expiresAt: null,
    });
    const { result } = setup(repo, 'user-1', serverGrant);
    await waitFor(() => expect(result.current.active).toBe(true));
    expect(serverGrant).not.toHaveBeenCalled();
  });

  it('still counts the status when the plans cannot be loaded', async () => {
    const repo = createMemorySubscriptionRepository({
      active: true,
      renews: true,
      expiresAt: null,
    });
    repo.plans = async () => {
      throw new Error('offline');
    };
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { result } = setup(repo);
    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(result.current.active).toBe(true);
    expect(result.current.plans).toEqual([]);
    warn.mockRestore();
  });
});
