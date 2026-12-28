import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { HostInstance } from 'react-native';

import { createMemorySettingsRepository } from '../../domain/settings/settings.repository';
import {
  SettingsProvider,
  useSettings,
} from '../../domain/settings/SettingsContext';
import { initialSettings } from '../../domain/settings/models/appSettings';
import { Onboarding, Tip } from '../../domain/settings/models/onboarding';
import { WindowOriginContext } from '../state/WindowOriginContext';
import { useTips } from './useTips';

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useIsFocused: () => true,
}));

const SETTLE = 900;
const group = [Tip.WeekStrip, Tip.Waypoints];

async function setup() {
  const repo = createMemorySettingsRepository();
  // The wizard finished, with these two tips still to see.
  await repo.save({
    ...initialSettings,
    onboarding: {
      ...Onboarding.DONE,
      tipsSeen: Onboarding.DONE.tipsSeen.filter((t) => !group.includes(t)),
    },
  });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <SettingsProvider repo={repo}>{children}</SettingsProvider>
  );
  const rootRef = { current: null } as React.RefObject<HostInstance | null>;
  const hook = renderHook(
    () => ({
      settings: useSettings(),
      tips: useTips({
        group,
        relevant: group,
        anchors: {},
        rootRef,
        ready: true,
        settleMs: SETTLE,
      }),
    }),
    { wrapper },
  );
  await waitFor(() => expect(hook.result.current.settings.ready).toBe(true));
  return hook;
}

describe('useTips pacing', () => {
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  afterAll(() => warn.mockRestore());

  it('waits for the screen before the first tip, then brings the next one on quickly', async () => {
    jest.useFakeTimers();
    try {
      const hook = await setup();
      expect(hook.result.current.tips.shown).toBeNull();

      await act(async () => {
        jest.advanceTimersByTime(SETTLE - 1);
      });
      expect(hook.result.current.tips.shown).toBeNull();
      await act(async () => {
        jest.advanceTimersByTime(1);
      });
      await waitFor(() =>
        expect(hook.result.current.tips.shown?.tip).toBe(Tip.WeekStrip),
      );

      await act(async () => {
        hook.result.current.tips.gotIt();
      });
      // Stays open rather than closing and reopening the overlay.
      expect(hook.result.current.tips.shown).not.toBeNull();
      // Well short of the settle time: the screen is already in place.
      await act(async () => {
        jest.advanceTimersByTime(200);
      });
      // Let the measuring finish, without moving the clock on.
      await act(async () => {});
      expect(hook.result.current.tips.shown?.tip).toBe(Tip.Waypoints);
    } finally {
      jest.useRealTimers();
    }
  });
});

/** A view that reports a fixed place, as measureInWindow does. */
function placedAt(x: number, y: number, width: number, height: number) {
  return {
    current: {
      measureInWindow: (
        done: (x: number, y: number, w: number, h: number) => void,
      ) => done(x, y, width, height),
    },
  } as unknown as React.RefObject<HostInstance | null>;
}

/** Shows the week strip's tip under an app root that measures as `origin` does. */
async function showWithOrigin(origin: React.RefObject<HostInstance | null>) {
  const repo = createMemorySettingsRepository();
  await repo.save({
    ...initialSettings,
    onboarding: {
      ...Onboarding.DONE,
      tipsSeen: Onboarding.DONE.tipsSeen.filter((t) => t !== Tip.WeekStrip),
    },
  });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <SettingsProvider repo={repo}>
      <WindowOriginContext.Provider value={origin}>
        {children}
      </WindowOriginContext.Provider>
    </SettingsProvider>
  );
  const { result } = renderHook(
    () =>
      useTips({
        group: [Tip.WeekStrip],
        relevant: [Tip.WeekStrip],
        anchors: { [Tip.WeekStrip]: placedAt(16, 100, 300, 40) },
        rootRef: placedAt(0, 0, 400, 700),
        ready: true,
        settleMs: 0,
      }),
    { wrapper },
  );
  // Past the hook's 1s wait for a measure that never answers (fake time where it matters).
  await waitFor(() => expect(result.current.shown).not.toBeNull(), {
    timeout: 2000,
  });
  return result.current.shown;
}

describe('useTips placement', () => {
  // In beforeAll: the pacing tests' afterAll would undo a spy made while collecting.
  let warn: jest.SpyInstance;
  beforeAll(() => {
    warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterAll(() => warn.mockRestore());

  it('points from the top of the screen, whichever way the phone counts the status bar', async () => {
    // This phone measures from below a 24pt status bar, so the app's top sits at -24.
    const shown = await showWithOrigin(placedAt(0, -24, 400, 800));
    expect(shown?.rect).toEqual({ x: 16, y: 124, width: 300, height: 40 });
  });

  it("shows the tip without pointing when the app's top can't be measured", async () => {
    const unmounted = { current: null } as React.RefObject<HostInstance | null>;
    const shown = await showWithOrigin(unmounted);
    expect(shown?.tip).toBe(Tip.WeekStrip);
    expect(shown?.rect).toBeNull();
  });

  it("doesn't wait forever on a measure that never answers", async () => {
    const silent = {
      current: { measureInWindow: () => {} },
    } as unknown as React.RefObject<HostInstance | null>;
    jest.useFakeTimers();
    try {
      const shown = await showWithOrigin(silent);
      expect(shown?.tip).toBe(Tip.WeekStrip);
      expect(shown?.rect).toBeNull();
    } finally {
      jest.useRealTimers();
    }
  });
});
