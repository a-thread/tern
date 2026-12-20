import React from 'react';
import { Platform } from 'react-native';
import { act, renderHook, waitFor } from '@testing-library/react-native';

import { ToastProvider } from '@shared/state/ToastContext';
import {
  ViewedDayProvider,
  useViewedDay,
} from '@shared/state/ViewedDayContext';
import { addDays, dayKey, parseDayKey } from '@shared/utils/date';
import { SettingsProvider } from '../../domain/settings/SettingsContext';
import { HealthAccess } from '../../domain/health/models/healthAccess';
import { SleepProvider, useSleep } from '../../domain/sleep/SleepContext';
import { createMemorySleepRepository } from '../../domain/sleep/sleep.repository';
import { createMemorySleepReader } from '../../domain/sleep/sleep.health';
import {
  SleepStage,
  type SleepSample,
} from '../../domain/sleep/models/sleepSample';
import { useSleepItems } from './useSleepItems';

const today = dayKey();
const on = (day: string, h: number) => {
  const d = parseDayKey(day);
  d.setHours(h);
  return d.toISOString();
};
const ringNight = (day: string): SleepSample => ({
  start: on(addDays(day, -1), 23),
  end: on(day, 7),
  stage: SleepStage.Light,
  source: 'ring',
});

async function items(samples: SleepSample[], readable = true) {
  const reader = readable
    ? createMemorySleepReader(samples, { access: HealthAccess.Connected })
    : null;
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <ToastProvider>
      <SettingsProvider
        repo={{
          load: async () => ({ trackSleep: true, sleepDecided: true }),
          save: async () => {},
          hasLoggedAnything: async () => true,
        }}
      >
        <ViewedDayProvider>
          <SleepProvider repo={createMemorySleepRepository()} reader={reader}>
            {children}
          </SleepProvider>
        </ViewedDayProvider>
      </SettingsProvider>
    </ToastProvider>
  );
  const hook = renderHook(
    () => ({
      items: useSleepItems(),
      sleep: useSleep(),
      viewed: useViewedDay(),
    }),
    {
      wrapper,
    },
  );
  await waitFor(() => expect(hook.result.current.sleep.ready).toBe(true));
  for (let i = 0; i < 3; i++) await act(async () => {});
  return hook;
}

describe('useSleepItems', () => {
  beforeEach(() => {
    jest.replaceProperty(Platform, 'OS', 'android');
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('shows the ring’s night as done, with a quick rating under it', async () => {
    const { result } = await items([ringNight(today)]);
    const [sleep] = result.current.items;
    expect(sleep.todo).toBeUndefined();
    expect(sleep.done?.title).toBe('Slept 8 h');
    expect(sleep.done?.sub).toMatch(/· Health Connect$/);
    expect(sleep.done?.below).toBeTruthy();
    expect(sleep.doneForReminders).toBe(true);
  });

  it('drops the quick rating once the night is rated, and says how it went', async () => {
    const { result } = await items([ringNight(today)]);
    await act(async () => {
      result.current.sleep.rate(today, 4);
    });
    const [sleep] = result.current.items;
    expect(sleep.done?.below).toBeUndefined();
    expect(sleep.done?.sub).toMatch(/^Rested · /);
  });

  it('waits for the health app while it has been bringing nights', async () => {
    const { result } = await items([ringNight(addDays(today, -1))]);
    const [sleep] = result.current.items;
    expect(sleep.todo).toMatchObject({
      title: "Last night's sleep",
      sub: 'Waiting for Health Connect · Log it yourself',
    });
  });

  it('asks to log it without a health app', async () => {
    const { result } = await items([], false);
    expect(result.current.items[0].todo?.title).toBe("Log last night's sleep");
  });

  it('on yesterday, asks to log that night rather than waiting', async () => {
    const { result } = await items([ringNight(addDays(today, -2))]);
    await act(async () => result.current.viewed.setDay(addDays(today, -1)));
    expect(result.current.items[0].todo?.title).toBe("Log that night's sleep");
  });
});
