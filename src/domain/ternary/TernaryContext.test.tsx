import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { AppState, type AppStateStatus } from 'react-native';

import { ToastProvider } from '@shared/state/ToastContext';
import { createMemoryBackend } from '../../BackendContext';
import { SettingsProvider, useSettings } from '../settings/SettingsContext';
import {
  type AppSettings,
  initialSettings,
} from '../settings/models/appSettings';
import { WaypointsProvider, useWaypoints } from '../waypoints/WaypointsContext';
import { WaypointSource } from '../waypoints/models/waypoint';
import { Milestones } from '../waypoints/models/milestone';
import { RouteId } from '../waypoints/models/routes';
import { JoinOutcome } from './models/ternary';
import {
  createMemoryTernaryRepository,
  type TernaryRepository,
} from './ternary.repository';
import { sampleTernary } from './ternary.mock';
import { TernaryProvider, useTernary } from './TernaryContext';

function setup(repo?: TernaryRepository, defaults?: AppSettings) {
  const backend = createMemoryBackend();
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <ToastProvider>
      <SettingsProvider repo={backend.settings} defaults={defaults}>
        <WaypointsProvider repo={backend.waypoints}>
          <TernaryProvider repo={repo}>{children}</TernaryProvider>
        </WaypointsProvider>
      </SettingsProvider>
    </ToastProvider>
  );
  return renderHook(
    () => ({
      ternary: useTernary(),
      settings: useSettings(),
      waypoints: useWaypoints(),
    }),
    { wrapper },
  );
}

describe('TernaryContext', () => {
  it('counts a fish as waiting until it has been seen', async () => {
    const today = new Date().toISOString().slice(0, 10);
    const { result } = setup(
      createMemoryTernaryRepository(sampleTernary(today)),
      { ...initialSettings, seenFish: [] },
    );
    await waitFor(() =>
      expect(result.current.ternary.unseenFish).toEqual(['f1']),
    );
    act(() => result.current.ternary.markFishSeen());
    await waitFor(() => expect(result.current.ternary.unseenFish).toEqual([]));
    expect(result.current.settings.settings.seenFish).toEqual(['f1']);
  });

  it('counts the fish already waiting as seen on the first load after updating', async () => {
    const today = new Date().toISOString().slice(0, 10);
    const { result } = setup(
      createMemoryTernaryRepository(sampleTernary(today)),
    );
    await waitFor(() =>
      expect(result.current.settings.settings.seenFish).toEqual(['f1']),
    );
    expect(result.current.ternary.unseenFish).toEqual([]);
  });

  it('brings in who showed up meanwhile when Tern comes back to the front', async () => {
    const today = new Date().toISOString().slice(0, 10);
    const repo = createMemoryTernaryRepository(sampleTernary(today));
    const mine = jest.spyOn(repo, 'mine');
    const listeners: ((state: AppStateStatus) => void)[] = [];
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_, fn) => {
      listeners.push(fn as (state: AppStateStatus) => void);
      return { remove: jest.fn() };
    });
    const { result } = setup(repo);
    await waitFor(() => expect(result.current.ternary.ternary).not.toBeNull());
    const before = mine.mock.calls.length;
    await act(async () => listeners.forEach((fn) => fn('active')));
    expect(mine.mock.calls.length).toBeGreaterThan(before);
    jest.restoreAllMocks();
  });

  it('remembers who you brought a fish to today', async () => {
    const today = new Date().toISOString().slice(0, 10);
    const { result } = setup(
      createMemoryTernaryRepository(sampleTernary(today)),
    );
    await waitFor(() => expect(result.current.ternary.ternary).not.toBeNull());
    const friend = result.current.ternary.ternary!.members.find((m) => !m.you)!;
    await act(() => result.current.ternary.bringFish(friend.userId));
    expect(result.current.ternary.ternary?.fishSentTo).toEqual([friend.userId]);
  });

  it('has nothing to offer on the phone, with no account', async () => {
    const { result } = setup(undefined);
    await waitFor(() => expect(result.current.ternary.ready).toBe(true));
    expect(result.current.ternary.available).toBe(false);
    expect(result.current.ternary.ternary).toBeNull();
  });

  it('starts a ternary of one', async () => {
    const { result } = setup(createMemoryTernaryRepository());
    await waitFor(() => expect(result.current.ternary.ready).toBe(true));
    await act(() =>
      result.current.ternary.create(
        'Sunday Walkers',
        'Ari',
        RouteId.Netherlands,
        6,
      ),
    );
    expect(result.current.ternary.ternary?.name).toBe('Sunday Walkers');
    expect(result.current.ternary.ternary?.members).toHaveLength(1);
    expect(result.current.ternary.ternary?.members[0].look).toBe(6);
    expect(result.current.ternary.ternary?.route).toBe(RouteId.Netherlands);
  });

  it('joins by code, and says when a code matches nothing', async () => {
    const { result } = setup(createMemoryTernaryRepository());
    await waitFor(() => expect(result.current.ternary.ready).toBe(true));
    let outcome: JoinOutcome | undefined;
    await act(async () => {
      outcome = await result.current.ternary.join('NOPE00', 'Ari', 3);
    });
    expect(outcome).toBe(JoinOutcome.NotFound);
    await act(async () => {
      outcome = await result.current.ternary.join('KTW4QP', 'Ari', 3);
    });
    expect(outcome).toBe(JoinOutcome.Joined);
    expect(
      result.current.ternary.ternary?.members.find((m) => m.you)?.name,
    ).toBe('Ari');
    // Nobody in the sample flies look 3, so Ari gets it.
    expect(
      result.current.ternary.ternary?.members.find((m) => m.you)?.look,
    ).toBe(3);
  });

  it('gives the next free bird when a friend flies the one you chose, and lets you change it', async () => {
    const { result } = setup(createMemoryTernaryRepository());
    await waitFor(() => expect(result.current.ternary.ready).toBe(true));
    // Maya flies look 1 in the sample, and 0 is free.
    await act(async () => {
      await result.current.ternary.join('KTW4QP', 'Ari', 1);
    });
    const you = () =>
      result.current.ternary.ternary?.members.find((m) => m.you)?.look;
    expect(you()).toBe(0);

    let changed: boolean | undefined;
    await act(async () => {
      changed = await result.current.ternary.setLook(1);
    });
    expect(changed).toBe(false);
    expect(you()).toBe(0);
    await act(async () => {
      changed = await result.current.ternary.setLook(7);
    });
    expect(changed).toBe(true);
    expect(you()).toBe(7);
  });

  it('shows a privacy change before the server answers, and undoes it if saving fails', async () => {
    let answer: (ok: boolean) => void = () => {};
    const memory = createMemoryTernaryRepository(sampleTernary('2026-11-10'));
    const repo: TernaryRepository = {
      ...memory,
      setPrivacy: (p) =>
        new Promise((resolve, reject) => {
          answer = (ok) =>
            ok
              ? memory.setPrivacy(p).then(resolve)
              : reject(new Error('offline'));
        }),
    };
    const { result } = setup(repo);
    await waitFor(() => expect(result.current.ternary.ternary).not.toBeNull());
    const flyingPrivately = () => result.current.ternary.ternary?.flyPrivately;

    let saving: Promise<void> = Promise.resolve();
    act(() => {
      saving = result.current.ternary.setPrivacy({
        flyPrivately: true,
        shareResting: false,
      });
    });
    expect(flyingPrivately()).toBe(true);
    await act(async () => {
      answer(true);
      await saving;
    });
    expect(flyingPrivately()).toBe(true);

    act(() => {
      saving = result.current.ternary.setPrivacy({
        flyPrivately: false,
        shareResting: false,
      });
    });
    expect(flyingPrivately()).toBe(false);
    await act(async () => {
      answer(false);
      await saving.catch(() => {});
    });
    expect(flyingPrivately()).toBe(true);
  });

  it('only remembers the stop on the first look, paying nothing', async () => {
    const { result } = setup(
      createMemoryTernaryRepository(sampleTernary('2026-11-10')),
    );
    await waitFor(() =>
      expect(result.current.settings.settings.ternaryArrival).not.toBeNull(),
    );
    expect(result.current.settings.settings.ternaryArrival?.day).toBeNull();
    expect(
      result.current.waypoints.events.some(
        (e) => e.source === WaypointSource.Arrival,
      ),
    ).toBe(false);
  });

  it('pays the arrival bonus when the shared bird reaches a new stop', async () => {
    let total = Milestones.STOPS[0].waypoints;
    const repo: TernaryRepository = {
      ...createMemoryTernaryRepository(),
      mine: async () => ({ ...sampleTernary('2026-11-10'), total }),
    };
    const { result } = setup(repo);
    await waitFor(() => expect(result.current.waypoints.ready).toBe(true));
    // The first look remembers the stop it's at.
    await waitFor(() =>
      expect(result.current.settings.settings.ternaryArrival?.stop).toBe(
        `1-${Milestones.STOPS[0].id}`,
      ),
    );
    total = Milestones.STOPS[1].waypoints;
    await act(() => result.current.ternary.reload());
    await waitFor(() =>
      expect(
        result.current.waypoints.events.some(
          (e) => e.source === WaypointSource.Arrival,
        ),
      ).toBe(true),
    );
  });
});
