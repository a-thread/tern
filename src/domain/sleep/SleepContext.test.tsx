import React from 'react';
import { Platform } from 'react-native';
import { act, renderHook, waitFor } from '@testing-library/react-native';

import { ToastProvider } from '@shared/state/ToastContext';
import { ViewedDayProvider } from '@shared/state/ViewedDayContext';
import { addDays, dayKey, parseDayKey } from '@shared/utils/date';
import { SettingsProvider, useSettings } from '../settings/SettingsContext';
import { createMemorySettingsRepository } from '../settings/settings.repository';
import { HealthAccess } from '../health/models/healthAccess';
import { createMemorySleepRepository } from './sleep.repository';
import { createMemorySleepReader } from './sleep.health';
import { SleepSource } from './models/sleepNight';
import { SleepStage, type SleepSample } from './models/sleepSample';
import { SleepProvider, useSleep } from './SleepContext';

const today = dayKey();
const on = (day: string, h: number, m = 0) => {
  const d = parseDayKey(day);
  d.setHours(h, m);
  return d.toISOString();
};
const ringNight = (day: string): SleepSample => ({
  start: on(addDays(day, -1), 23),
  end: on(day, 7),
  stage: SleepStage.Light,
  source: 'ring',
});

async function setup(
  samples: SleepSample[] = [],
  connected = true,
  repo = createMemorySleepRepository(),
) {
  const reader = createMemorySleepReader(samples, {
    access: connected ? HealthAccess.Connected : HealthAccess.NeedsPermission,
  });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <ToastProvider>
      <SettingsProvider repo={createMemorySettingsRepository()}>
        <ViewedDayProvider>
          <SleepProvider repo={repo} reader={reader}>
            {children}
          </SleepProvider>
        </ViewedDayProvider>
      </SettingsProvider>
    </ToastProvider>
  );
  const hook = renderHook(
    () => ({ sleep: useSleep(), settings: useSettings() }),
    { wrapper },
  );
  await waitFor(() => {
    expect(hook.result.current.sleep.ready).toBe(true);
    expect(hook.result.current.settings.ready).toBe(true);
  });
  // Reading access, the nights, then switching sleep on each take a turn.
  for (let i = 0; i < 3; i++) await act(async () => {});
  return hook;
}

describe('SleepProvider', () => {
  beforeEach(() => {
    jest.replaceProperty(Platform, 'OS', 'android');
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('doesn’t save a rating over a night it couldn’t read, and reads again', async () => {
    const repo = createMemorySleepRepository();
    const night = {
      day: today,
      bedAt: on(addDays(today, -1), 23),
      wakeAt: on(today, 7),
      rating: null,
      updatedAt: on(today, 8),
    };
    await repo.save(night);
    jest.spyOn(repo, 'load').mockRejectedValueOnce(new Error('unreadable'));
    const { result } = await setup([], false, repo);

    let saved = true;
    await act(async () => {
      saved = result.current.sleep.rate(today, 4);
    });
    expect(saved).toBe(false);
    expect(await repo.load(today, today)).toEqual([night]);

    await act(async () => {
      result.current.sleep.rate(today, 4);
    });
    expect(await repo.load(today, today)).toEqual([
      expect.objectContaining({ bedAt: night.bedAt, rating: 4 }),
    ]);
  });

  it('shows the ring’s night, and turns sleep on by itself the first time it finds one', async () => {
    const { result } = await setup([ringNight(today)]);
    expect(result.current.sleep.onDay).toMatchObject({
      source: SleepSource.HealthConnect,
      times: { asleepMinutes: 8 * 60 },
    });
    expect(result.current.settings.settings.trackSleep).toBe(true);
    expect(result.current.settings.settings.sleepDecided).toBe(true);
  });

  it('stays off once switched off, though the ring keeps bringing nights', async () => {
    const { result } = await setup([ringNight(today)]);
    await act(async () => {
      result.current.settings.updateSettings({ trackSleep: false });
    });
    for (let i = 0; i < 3; i++) await act(async () => {});
    expect(result.current.settings.settings.trackSleep).toBe(false);
  });

  it('lets a rating rate the ring’s night, and times logged by hand replace it', async () => {
    const { result } = await setup([ringNight(today)]);
    await act(async () => {
      result.current.sleep.rate(today, 4);
    });
    expect(result.current.sleep.onDay).toMatchObject({
      rating: 4,
      source: SleepSource.HealthConnect,
    });
    await act(async () => {
      result.current.sleep.saveNight(today, {
        bedAt: on(addDays(today, -1), 23, 30),
        wakeAt: on(today, 6, 30),
      });
    });
    expect(result.current.sleep.onDay).toMatchObject({
      rating: 4,
      source: SleepSource.Manual,
      times: { asleepMinutes: 7 * 60 },
    });
    await act(async () => result.current.sleep.clearOwnTimes(today));
    expect(result.current.sleep.onDay).toMatchObject({
      rating: 4,
      source: SleepSource.HealthConnect,
    });
  });

  it('waits for the health app only while it has been bringing nights', async () => {
    const recent = await setup([ringNight(addDays(today, -1))]);
    expect(recent.result.current.sleep.onDay).toBeUndefined();
    expect(recent.result.current.sleep.waitingForHealth).toBe(true);

    const stale = await setup([ringNight(addDays(today, -5))]);
    expect(stale.result.current.sleep.waitingForHealth).toBe(false);
  });

  it('refuses a night that doesn’t make sense, or one too far back', async () => {
    const { result } = await setup([]);
    let ok = true;
    await act(async () => {
      ok = result.current.sleep.saveNight(today, {
        bedAt: on(today, 7),
        wakeAt: on(today, 6),
      });
    });
    expect(ok).toBe(false);
    await act(async () => {
      ok = result.current.sleep.rate(addDays(today, -3), 3);
    });
    expect(ok).toBe(false);
  });

  it('asks for permission, then reads', async () => {
    const { result } = await setup([ringNight(today)], false);
    expect(result.current.sleep.onDay).toBeUndefined();
    await act(async () => {
      await result.current.sleep.connect();
    });
    expect(result.current.sleep.access).toBe(HealthAccess.Connected);
    expect(result.current.sleep.onDay?.times?.asleepMinutes).toBe(8 * 60);
  });
});
