import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { AppState } from 'react-native';
import { createRequiredContext } from '@shared/state/createRequiredContext';
import { useLoader } from '@shared/hooks/useLoader';
import { useDayKey } from '@shared/hooks/useDayKey';
import { useSettings } from '../settings/SettingsContext';
import { useWaypoints } from '../waypoints/WaypointsContext';
import { WaypointSource } from '../waypoints/models/waypoint';
import { RouteId } from '../waypoints/models/routes';
import type { TernaryRepository } from './ternary.repository';
import { arrivalDue } from './models/stopover';
import {
  type JoinOutcome,
  type ReportKind,
  routeOf,
  type SharedMeal,
  type Ternary,
  TernaryRules,
  unseenFish,
} from './models/ternary';

type TernaryContextValue = {
  /** Ternaries can be used here: signed in with Tern Plus. */
  available: boolean;
  ready: boolean;
  /** The caller's ternary today, or null. */
  ternary: Ternary | null;
  /**
   * Hidden for now (a break, not leaving): Journey shows only a row to bring it back. No
   * arrival is paid meanwhile; a stop reached during the break pays once it's shown again.
   */
  hidden: boolean;
  /** The last read failed, so a missing `ternary` doesn't mean there is none. */
  failed: boolean;
  reload: () => Promise<unknown>;
  create: (
    name: string,
    yourName: string,
    route: RouteId,
    look: number,
  ) => Promise<void>;
  /** The birds flown in the ternary with this invite code, or null if there's none. */
  looksTaken: (code: string) => Promise<number[] | null>;
  /** Joins as `look`, or the first free bird if a friend already flies it. */
  join: (code: string, yourName: string, look: number) => Promise<JoinOutcome>;
  /** Changes the bird you fly as; false if a friend already flies it. */
  setLook: (look: number) => Promise<boolean>;
  leave: () => Promise<void>;
  setPrivacy: (privacy: {
    flyPrivately: boolean;
    shareResting: boolean;
  }) => Promise<void>;
  bringFish: (toUserId: string) => Promise<void>;
  /** Ids of the fish brought to you since you last looked: the Journey tab's badge. */
  unseenFish: string[];
  /** You've looked at every fish waiting for you. */
  markFishSeen: () => void;
  sendPostcard: (stopId: string) => Promise<void>;
  bringDish: (stop: string, dish: SharedMeal) => Promise<void>;
  removeDish: (dishId: string) => Promise<void>;
  block: (userId: string) => Promise<void>;
  unblock: (userId: string) => Promise<void>;
  report: (kind: ReportKind, target: string) => Promise<void>;
};

const [TernaryContext, useTernary] = createRequiredContext<TernaryContextValue>(
  'useTernary',
  'TernaryProvider',
);
export { useTernary };

/**
 * The signed-in person's ternary. App-wide, since both Journey (the tab) and the ternary's own
 * screens (in the root stack) read it. Without `repo` (on the phone, with no account) there's
 * nothing to load and `available` is false.
 *
 * Pays the arrival bonus: when the shared bird reaches a new stop, 25 waypoints on the
 * person's own journey, at most once a week (`arrivalDue`).
 */
export function TernaryProvider({
  repo,
  children,
}: {
  repo?: TernaryRepository;
  children: React.ReactNode;
}) {
  const today = useDayKey();
  const { settings, ready: settingsReady, updateSettings } = useSettings();
  const { addWaypoints, ready: waypointsReady } = useWaypoints();
  const [ternary, setTernary] = useState<Ternary | null>(null);

  const { ready, failed, reload } = useLoader(
    useCallback(async () => (repo ? repo.mine(today) : null), [repo, today]),
    setTernary,
    'Could not load your ternary',
  );

  // Friends show up through the day: coming back to Tern brings in who's here now.
  useEffect(() => {
    if (!repo) return;
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') reload();
    });
    return () => sub.remove();
  }, [repo, reload]);

  const hidden = settings.hideTernary;
  const total = ternary?.total;
  // With sample friends the total may be moved on to show the table: never paid, or remembered.
  const sample = Boolean(ternary?.sample);
  const route = ternary ? routeOf(ternary) : RouteId.Greenland;
  const ternaryId = ternary?.id;
  // This provider sits above LoadGate, so the ternary can arrive before settings and the
  // ledger do: until both have loaded, the remembered arrival and the break aren't known.
  const loaded = settingsReady && waypointsReady;
  useEffect(() => {
    if (!loaded || total === undefined || hidden || sample) return;
    const due = arrivalDue(
      total,
      settings.ternaryArrival,
      today,
      route,
      ternaryId,
    );
    if (JSON.stringify(due.seen) !== JSON.stringify(settings.ternaryArrival)) {
      updateSettings({ ternaryArrival: due.seen });
    }
    if (due.pay)
      addWaypoints(TernaryRules.ARRIVAL_POINTS, WaypointSource.Arrival);
    // Only a new total, a new day or another ternary can bring an arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, total, today, hidden, sample, route, ternaryId]);

  const then = useCallback(
    <A extends unknown[], R>(fn: (...args: A) => Promise<R>) =>
      async (...args: A): Promise<R> => {
        const result = await fn(...args);
        await reload();
        return result;
      },
    [reload],
  );

  const fish = ternary?.fish;
  const seenFish = settings.seenFish;
  const unseen = useMemo(
    () =>
      settingsReady && !hidden && fish && seenFish
        ? unseenFish(fish, seenFish).map((f) => f.id)
        : [],
    [settingsReady, hidden, fish, seenFish],
  );
  // Reloads hand back a new fish list before the last write has settled: write each list once.
  const written = useRef<string | null>(null);
  const saveSeen = useCallback(
    (ids: string[]) => {
      const key = ids.join(',');
      if (written.current === key) return;
      written.current = key;
      updateSettings({ seenFish: ids });
    },
    [updateSettings],
  );
  // Updating from a build without the badge: what's already waiting was seen without it.
  useEffect(() => {
    if (settingsReady && fish && seenFish === null) {
      saveSeen(fish.map((f) => f.id));
    }
  }, [settingsReady, fish, seenFish, saveSeen]);
  const markFishSeen = useCallback(() => {
    // Only the fish still waiting: older ones have dropped off the list, so it stays small.
    if (fish && unseenFish(fish, seenFish ?? []).length) {
      saveSeen(fish.map((f) => f.id));
    }
  }, [fish, seenFish, saveSeen]);

  const value = useMemo<TernaryContextValue>(() => {
    const need = () => {
      if (!repo) throw new Error('Ternaries need an account with Tern Plus');
      return repo;
    };
    return {
      available: Boolean(repo),
      ready,
      failed,
      ternary,
      hidden,
      reload,
      create: then(
        (name: string, yourName: string, route: RouteId, look: number) =>
          need().create(name, yourName, route, look),
      ),
      looksTaken: (code) => need().looksTaken(code),
      join: then((code: string, yourName: string, look: number) =>
        need().join(code, yourName, look),
      ),
      setLook: then((look: number) => need().setLook(look)),
      // A break belongs to the ternary it was taken from: the next one starts shown.
      leave: then(async () => {
        await need().leave();
        if (hidden) updateSettings({ hideTernary: false });
      }),
      // Shown at once, so the switch and your row don't wait on the server; a failed save
      // reloads what the server has.
      setPrivacy: async (p) => {
        setTernary((t) => (t ? { ...t, ...p } : t));
        try {
          await need().setPrivacy(p);
        } finally {
          await reload();
        }
      },
      bringFish: then((to: string) => need().bringFish(to, today)),
      unseenFish: unseen,
      markFishSeen,
      sendPostcard: then((stopId: string) =>
        need().sendPostcard(stopId, today),
      ),
      bringDish: then((stop: string, dish: SharedMeal) =>
        need().bringDish(stop, dish),
      ),
      removeDish: then((dishId: string) => need().removeDish(dishId)),
      block: then((userId: string) => need().block(userId)),
      unblock: then((userId: string) => need().unblock(userId)),
      report: (kind, target) => need().report(kind, target),
    };
  }, [
    repo,
    ready,
    failed,
    ternary,
    hidden,
    reload,
    then,
    today,
    updateSettings,
    unseen,
    markFishSeen,
  ]);

  return (
    <TernaryContext.Provider value={value}>{children}</TernaryContext.Provider>
  );
}
