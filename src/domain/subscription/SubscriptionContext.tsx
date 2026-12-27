import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { createRequiredContext } from '@shared/state/createRequiredContext';
import { useLoader } from '@shared/hooks/useLoader';
import { StoreSheet } from '@shared/state/storeSheet';
import type { SubscriptionRepository } from './subscription.repository';
import {
  NO_SUBSCRIPTION,
  type PlanOption,
  sortPlans,
  sortTips,
  type SubscriptionStatus,
  Tier,
  type TipOption,
  type TipResult,
} from './models/subscription';

type SubscriptionContextValue = {
  /** False until the status and plans have loaded once. The tip jar loads apart and never holds this up. */
  ready: boolean;
  /** Tern Plus is on, so an account can be made and synced. */
  active: boolean;
  /** Let Plus features run: it is on, or an account's status couldn't be checked. */
  unlocked: boolean;
  /** The store has answered that there is no Plus. Only then is it offered unasked. */
  locked: boolean;
  /** Plus is on as Tern Plus Supporter: the thank-you (a trail colour on Journey) is theirs. */
  supporter: boolean;
  /** Account id, null for the phone, undefined before the first answer. Act on `active` only once it matches. */
  checkedFor: string | null | undefined;
  /** The store answered that check. False when it couldn't be reached: `active` is then unknown, not false. */
  known: boolean;
  status: SubscriptionStatus;
  /** What can be bought, yearly first; empty when the store has nothing to offer. */
  plans: PlanOption[];
  /** Asks again, since a used trial stops being offered. */
  refreshPlans: () => Promise<void>;
  /** Buys a plan. True once Plus is on; false if the person backed out. Throws if the store failed. */
  purchase: (id: string) => Promise<boolean>;
  /** Looks for an earlier purchase. True if one was found. Throws if the store failed. */
  restore: () => Promise<boolean>;
  /** The tip jar's amounts, smallest first; empty when the store has none. */
  tips: TipOption[];
  /** Leaves a tip: paid, backed out of, or waiting on the payment. Throws if the store failed. */
  tip: (id: string) => Promise<TipResult>;
};

const [SubscriptionContext, useSubscription] =
  createRequiredContext<SubscriptionContextValue>(
    'useSubscription',
    'SubscriptionProvider',
  );
export { useSubscription };

/** Plus granted by the server rather than bought: a manual grant, for testers and grandfathered accounts. */
const GRANTED: SubscriptionStatus = {
  active: true,
  renews: false,
  expiresAt: null,
};

/**
 * Above the sign-in screens, since buying comes first. `serverGrant` is asked when the store
 * says no, so a hand-granted Plus still counts.
 */
export function SubscriptionProvider({
  repo,
  userId,
  serverGrant,
  children,
}: {
  repo: SubscriptionRepository;
  userId: string | null;
  serverGrant?: () => Promise<boolean>;
  children: React.ReactNode;
}) {
  const [status, setStatus] = useState<SubscriptionStatus>(NO_SUBSCRIPTION);
  const [checked, setChecked] = useState<{
    for: string | null | undefined;
    known: boolean;
  }>({ for: undefined, known: false });
  const [plans, setPlans] = useState<PlanOption[]>([]);
  const [plansLoaded, setPlansLoaded] = useState(false);
  const [tips, setTips] = useState<TipOption[]>([]);
  const granted = useRef(false);

  // Identifying first means the status read is the account's, not the phone's.
  const { ready: statusReady } = useLoader(
    useCallback(async () => {
      let identified = await repo.identify(userId).catch((e) => {
        // Unknown, not "no Plus": nothing is moved on a status the store didn't give.
        console.warn('Could not reach the store for Tern Plus', e);
        return null;
      });
      let byGrant = false;
      if (identified && !identified.active && userId && serverGrant) {
        const server = await serverGrant().catch((e) => {
          console.warn('Could not ask the server about Tern Plus', e);
          return null;
        });
        if (server) {
          identified = GRANTED;
          byGrant = true;
        } else if (server === null) {
          // The store says no but the server couldn't say: unknown, so nothing is moved.
          identified = null;
        }
      }
      return { identified, userId, byGrant };
    }, [repo, userId, serverGrant]),
    ({ identified, userId: forUser, byGrant }) => {
      granted.current = byGrant;
      setStatus(identified ?? NO_SUBSCRIPTION);
      setChecked({ for: forUser, known: identified !== null });
    },
    'Could not load Tern Plus',
  );

  // Its own load, so what can be bought never holds up whether Plus is on. After the
  // status, since trial eligibility is the identified person's.
  useLoader(
    useCallback(
      async () =>
        checked.for === undefined
          ? null
          : repo.plans().catch((e) => {
              console.warn('Could not load Tern Plus plans', e);
              return [];
            }),
      [repo, checked.for],
    ),
    (offered) => {
      if (!offered) return;
      setPlans(sortPlans(offered));
      setPlansLoaded(true);
    },
    'Could not load Tern Plus plans',
  );
  const ready = statusReady && plansLoaded;

  // Its own load, so a slow tip jar never holds up whether Plus is on.
  useLoader(
    useCallback(
      () =>
        repo.tips().catch((e) => {
          // No tip jar is just no tip jar.
          console.warn('Could not load the tip jar', e);
          return [];
        }),
      [repo],
    ),
    (jar) => setTips(sortTips(jar)),
    'Could not load the tip jar',
  );

  useEffect(
    () =>
      repo.onChange((next) => {
        // The store has no purchase for a granted account, so its "no" changes nothing.
        if (granted.current && !next.active) return;
        setStatus(next);
      }),
    [repo],
  );

  const refreshPlans = useCallback(
    () =>
      repo.plans().then(
        (offered) => setPlans(sortPlans(offered)),
        (e) => console.warn('Could not reload Tern Plus plans', e),
      ),
    [repo],
  );

  const purchase = useCallback(
    async (id: string) => {
      let next = await StoreSheet.during(() => repo.purchase(id));
      if (!next) return false;
      const bought = plans.find((p) => p.id === id);
      if (next.active && !next.supporter && bought?.tier === Tier.Supporter) {
        // The store can lag a moment behind a new Supporter purchase: ask once more.
        next = await repo.status().catch((e) => {
          console.warn('Could not re-read Tern Plus after buying', e);
          return next as SubscriptionStatus;
        });
      }
      setStatus(next);
      return next.active;
    },
    [repo, plans],
  );

  const restore = useCallback(async () => {
    const next = await repo.restore();
    setStatus(next);
    return next.active;
  }, [repo]);

  const tip = useCallback((id: string) => repo.tip(id), [repo]);

  const value = useMemo(
    () => ({
      ready,
      active: status.active,
      supporter: status.active && Boolean(status.supporter),
      // Signed in and unreachable gets the benefit of the doubt, as the sync does.
      unlocked:
        status.active || (typeof checked.for === 'string' && !checked.known),
      locked: checked.for !== undefined && checked.known && !status.active,
      checkedFor: checked.for,
      known: checked.known,
      status,
      plans,
      refreshPlans,
      purchase,
      restore,
      tips,
      tip,
    }),
    [ready, status, checked, plans, refreshPlans, purchase, restore, tips, tip],
  );
  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  );
}
