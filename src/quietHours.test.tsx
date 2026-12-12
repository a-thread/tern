import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppProviders } from './AppProviders';
import { BackendProvider, createMemoryBackend } from './BackendContext';
import { useSettings } from './domain/settings/SettingsContext';
import { syncReminders } from './domain/settings/reminders';
import { Reminders } from './domain/settings/models/reminderPlan';
import type { AppSettings } from './domain/settings/models/appSettings';
import { HealthAccess } from './domain/health/models/healthAccess';
import type { SleepReader } from './domain/sleep/sleepReader';
import {
  SleepStage,
  type SleepSample,
} from './domain/sleep/models/sleepSample';
import { createMemorySleepRepository } from './domain/sleep/sleep.repository';
import FoodSettingsScreen from './settings/food/FoodSettingsScreen';
import RemindersSettingsScreen from './settings/reminders/RemindersSettingsScreen';
import WaterSettingsScreen from './settings/water/WaterSettingsScreen';
import { ToastProvider } from '@shared/state/ToastContext';
import { addDays, dayKey, parseDayKey } from '@shared/utils/date';

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn() }),
}));
jest.mock('./domain/settings/reminders', () => ({
  SyncResult: { Ok: 'ok', Denied: 'denied' },
  syncReminders: jest.fn(async () => 'ok'),
  syncStreakAlerts: jest.fn(async () => {}),
}));

const NOTE = /stay quiet while you're usually asleep, 11:00 PM to 7:00 AM/i;
const metrics = {
  frame: { x: 0, y: 0, width: 360, height: 800 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

const week = Array.from({ length: 7 }, (_, i) => {
  const day = addDays(dayKey(), -i);
  const wake = parseDayKey(day);
  wake.setHours(7);
  const bed = parseDayKey(addDays(day, -1));
  bed.setHours(23);
  const wakeAt = wake.toISOString();
  return {
    day,
    bedAt: bed.toISOString(),
    wakeAt,
    rating: null,
    updatedAt: wakeAt,
  };
});

let settings: ReturnType<typeof useSettings>;
function Grab() {
  settings = useSettings();
  return null;
}

async function open(screen: React.ReactElement) {
  const backend = {
    ...createMemoryBackend(),
    sleep: createMemorySleepRepository(week),
  };
  const ui = render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ToastProvider>
        <BackendProvider backend={backend}>
          <AppProviders>
            <Grab />
            {screen}
          </AppProviders>
        </BackendProvider>
      </ToastProvider>
    </SafeAreaProvider>,
  );
  await waitFor(() => expect(settings?.ready).toBe(true));
  await act(async () =>
    settings.updateSettings({
      trackSleep: true,
      sleepDecided: true,
      trackFood: true,
      trackWater: true,
      onboarding: {
        ...settings.settings.onboarding,
        wizardDone: true,
        notificationsAsked: true,
      },
      reminders: {
        ...Reminders.DEFAULTS,
        water: { ...Reminders.DEFAULTS.water, on: true },
      },
    }),
  );
  return ui;
}

const lastQuietHours = () =>
  jest.mocked(syncReminders).mock.lastCall?.[1]?.quietHours;

describe('quiet hours', () => {
  beforeEach(() => AsyncStorage.clear());
  it('reach the scheduler from a week of sleep, and stop with sleep tracking', async () => {
    const ui = await open(<RemindersSettingsScreen />);
    await waitFor(() =>
      expect(lastQuietHours()).toEqual({ from: 23 * 60, to: 7 * 60 }),
    );
    ui.getByText(NOTE);

    await act(async () => settings.updateSettings({ trackSleep: false }));
    await waitFor(() => expect(lastQuietHours()).toBeNull());
    expect(ui.queryByText(NOTE)).toBeNull();
  });

  it.each([
    ['Food', <FoodSettingsScreen key='food' />],
    ['Water', <WaterSettingsScreen key='water' />],
  ])('are explained on the %s page too', async (_, screen) => {
    const ui = await open(screen);
    await waitFor(() => ui.getByText(NOTE));
  });

  it('are left unsaid with no meal or water reminder on', async () => {
    const ui = await open(<RemindersSettingsScreen />);
    await waitFor(() => ui.getByText(NOTE));
    await act(async () =>
      settings.updateSettings({
        reminders: {
          ...Reminders.DEFAULTS,
          mealLog: { ...Reminders.DEFAULTS.mealLog, on: false },
        },
      }),
    );
    await waitFor(() => expect(ui.queryByText(NOTE)).toBeNull());
  });

  it('stop when the phone has moved to another time zone', async () => {
    const offset = new Date().getTimezoneOffset() + 8 * 60;
    await AsyncStorage.setItem(
      'tern.sleep.zoneMove',
      JSON.stringify({ offset, movedOn: null }),
    );
    const ui = await open(<RemindersSettingsScreen />);
    await waitFor(async () =>
      expect(await AsyncStorage.getItem('tern.sleep.zoneMove')).toContain(
        dayKey(),
      ),
    );
    await act(async () => {});
    expect(lastQuietHours()).toBeNull();
    expect(ui.queryByText(NOTE)).toBeNull();
  });

  it('are waited for at launch, so no sync plans without them', async () => {
    jest.mocked(syncReminders).mockClear();
    const backend = createMemoryBackend();
    const saved = (await backend.settings.load()) as AppSettings | null;
    await backend.settings.save({
      ...saved,
      trackSleep: true,
      sleepDecided: true,
      healthData: { ...saved?.healthData, readSleep: true },
      onboarding: {
        ...saved?.onboarding,
        wizardDone: true,
        notificationsAsked: true,
      },
    } as AppSettings);
    let arrive = (_: SleepSample[]) => {};
    const reader: SleepReader = {
      status: async () => HealthAccess.Connected,
      connect: async () => HealthAccess.Connected,
      getRange: () => new Promise((r) => (arrive = r)),
    };
    render(
      <ToastProvider>
        <BackendProvider backend={{ ...backend, sleepReader: reader }}>
          <AppProviders>{null}</AppProviders>
        </BackendProvider>
      </ToastProvider>,
    );
    for (let i = 0; i < 20; i++) await act(async () => {});
    expect(syncReminders).not.toHaveBeenCalled();

    await act(async () =>
      arrive(
        week.map((n) => ({
          start: n.bedAt,
          end: n.wakeAt,
          stage: SleepStage.Asleep,
          source: 'ring',
        })),
      ),
    );
    await waitFor(() => expect(syncReminders).toHaveBeenCalled());
    expect(
      jest.mocked(syncReminders).mock.calls.map((c) => c[1]?.quietHours),
    ).toEqual([{ from: 23 * 60, to: 7 * 60 }]);
  });
});
