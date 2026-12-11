import React from 'react';
import { Platform } from 'react-native';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ToastProvider } from '@shared/state/ToastContext';
import { ViewedDayProvider } from '@shared/state/ViewedDayContext';
import { addDays, dayKey, parseDayKey } from '@shared/utils/date';
import { SettingsProvider } from '../domain/settings/SettingsContext';
import { HealthAccess } from '../domain/health/models/healthAccess';
import { SleepProvider, useSleep } from '../domain/sleep/SleepContext';
import { createMemorySleepRepository } from '../domain/sleep/sleep.repository';
import { createMemorySleepReader } from '../domain/sleep/sleep.health';
import {
  SleepStage,
  type SleepSample,
} from '../domain/sleep/models/sleepNight';
import type { SleepEntry } from '../domain/sleep/models/sleepEntry';
import SleepScreen from './SleepScreen';

const today = dayKey();
const on = (day: string, h: number, m = 0) => {
  const d = parseDayKey(day);
  d.setHours(h, m);
  return d.toISOString();
};
const metrics = {
  frame: { x: 0, y: 0, width: 360, height: 800 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

/** The screen opens from a loaded Today, so it waits for the nights as the app does. */
function Loaded({ children }: { children: React.ReactNode }) {
  return useSleep().ready ? <>{children}</> : null;
}

async function open(samples: SleepSample[] = [], entries: SleepEntry[] = []) {
  const repo = createMemorySleepRepository(entries);
  const saved = jest.spyOn(repo, 'save');
  const goBack = jest.fn();
  const ui = render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ToastProvider>
        <SettingsProvider
          repo={{
            load: async () => ({ trackSleep: true, sleepDecided: true }),
            save: async () => {},
            hasLoggedAnything: async () => true,
          }}
        >
          <ViewedDayProvider>
            <SleepProvider
              repo={repo}
              reader={createMemorySleepReader(samples, {
                access: HealthAccess.Connected,
              })}
            >
              <Loaded>
                <SleepScreen
                  navigation={{ goBack } as never}
                  route={{
                    key: 'sleep',
                    name: 'Sleep',
                    params: { day: today },
                  }}
                />
              </Loaded>
            </SleepProvider>
          </ViewedDayProvider>
        </SettingsProvider>
      </ToastProvider>
    </SafeAreaProvider>,
  );
  for (let i = 0; i < 4; i++) await act(async () => {});
  return { ui, saved, goBack };
}

const lastSaved = (saved: jest.SpyInstance) =>
  saved.mock.calls[saved.mock.calls.length - 1][0] as SleepEntry;

describe('Sleep screen', () => {
  beforeEach(() => {
    jest.replaceProperty(Platform, 'OS', 'android');
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('shows the ring’s night read-only, and saves only a rating for it', async () => {
    const { ui, saved, goBack } = await open([
      {
        start: on(addDays(today, -1), 23),
        end: on(today, 7),
        stage: SleepStage.Light,
        source: 'ring',
      },
    ]);
    ui.getByText('From Health Connect');
    expect(ui.queryByLabelText('Bedtime')).toBeNull();
    await act(async () => {
      fireEvent.press(ui.getByLabelText('How you slept: Rested'));
    });
    await act(async () => {
      // The big button at the bottom; the header has a Save too.
      fireEvent.press(ui.getAllByText('Save').at(-1)!);
    });
    await waitFor(() => expect(saved).toHaveBeenCalled());
    expect(lastSaved(saved)).toMatchObject({
      bedAt: null,
      wakeAt: null,
      rating: 4,
    });
    expect(goBack).toHaveBeenCalled();
  });

  it('switches to your own times on request', async () => {
    const { ui, saved } = await open([
      {
        start: on(addDays(today, -1), 23),
        end: on(today, 7),
        stage: SleepStage.Light,
        source: 'ring',
      },
    ]);
    await act(async () => {
      fireEvent.press(ui.getByText('Use my own times'));
    });
    ui.getByLabelText('Bedtime');
    await act(async () => {
      // The big button at the bottom; the header has a Save too.
      fireEvent.press(ui.getAllByText('Save').at(-1)!);
    });
    await waitFor(() => expect(saved).toHaveBeenCalled());
    expect(lastSaved(saved)).toMatchObject({
      bedAt: on(addDays(today, -1), 23),
      wakeAt: on(today, 7),
    });
  });

  it('without a health night, starts at 11 pm to 7 am and saves on one tap', async () => {
    const { ui, saved } = await open();
    // The sky is hidden from screen readers; the timeline says the same.
    ui.getByText('8 h', { includeHiddenElements: true });
    await act(async () => {
      fireEvent(ui.getByLabelText('Woke up'), 'accessibilityAction', {
        nativeEvent: { actionName: 'decrement' },
      });
    });
    ui.getByText('7 h 45 m', { includeHiddenElements: true });
    await act(async () => {
      // The big button at the bottom; the header has a Save too.
      fireEvent.press(ui.getAllByText('Save').at(-1)!);
    });
    await waitFor(() => expect(saved).toHaveBeenCalled());
    expect(lastSaved(saved)).toMatchObject({
      bedAt: on(addDays(today, -1), 23),
      wakeAt: on(today, 6, 45),
      rating: null,
    });
  });

  it('offers the health app’s times only when it read a night', async () => {
    const own: SleepEntry = {
      day: today,
      bedAt: on(addDays(today, -1), 23),
      wakeAt: on(today, 7),
      rating: null,
      updatedAt: on(today, 8),
    };
    const { ui } = await open([], [own]);
    expect(ui.queryByText("Use Health Connect's times")).toBeNull();
    ui.getByText('Remove this night');
  });

  it('calls removing a rating on a read night what it is', async () => {
    const { ui } = await open(
      [
        {
          start: on(addDays(today, -1), 23),
          end: on(today, 7),
          stage: SleepStage.Light,
          source: 'ring',
        },
      ],
      [
        {
          day: today,
          bedAt: null,
          wakeAt: null,
          rating: 2,
          updatedAt: on(today, 8),
        },
      ],
    );
    ui.getByText('Remove rating');
    expect(ui.queryByText('Remove this night')).toBeNull();
  });
});
