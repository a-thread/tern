import React from 'react';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { createMemoryBackend } from '../BackendContext';
import { ToastProvider } from '@shared/state/ToastContext';
import { ViewedDayProvider } from '@shared/state/ViewedDayContext';
import { addDays, dayKey } from '@shared/utils/date';
import { FoodProvider } from '../domain/food/FoodContext';
import { createMemoryFoodRepository } from '../domain/food/food.repository';
import { WaypointsProvider } from '../domain/waypoints/WaypointsContext';
import {
  SettingsProvider,
  useSettings,
} from '../domain/settings/SettingsContext';
import { WeightProvider, useWeight } from '../domain/weight/WeightContext';
import { MedicationProvider } from '../domain/medication/MedicationContext';
import { WaterProvider } from '../domain/water/WaterContext';
import { MoodProvider } from '../domain/mood/MoodContext';
import { MovementProvider } from '../domain/movement/MovementContext';
import { DayNotesProvider } from '../domain/day-notes/DayNotesContext';
import { SleepProvider } from '../domain/sleep/SleepContext';
import {
  ActivityProvider,
  useActivity,
} from '../domain/activity/ActivityContext';
import { type StepsRepository } from '../domain/activity/steps.repository';
import { HealthAccess } from '../domain/health/models/healthAccess';
import { Frequency } from '@shared/models/frequency';
import TodayScreen from './TodayScreen';
import { UnwellDaysProvider } from '../domain/unwell-days/UnwellDaysContext';
import {
  createMemoryUnwellDaysRepository,
  type UnwellDaysRepository,
} from '../domain/unwell-days/unwellDays.repository';

// With reduce motion on nothing flies or loops, so the scene is easy to test: it is just
// there, or not.
jest.mock('@shared/hooks/useReduceMotion', () => ({
  useReduceMotion: () => true,
}));
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn() }),
  useIsFocused: () => true,
  // Runs its effect once mounted, as if the screen had just come into focus.
  useFocusEffect: (effect: () => void | (() => void)) => {
    const { useEffect } = jest.requireActual('react');
    useEffect(() => effect(), [effect]);
  },
}));

const metrics = {
  frame: { x: 0, y: 0, width: 360, height: 800 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

/** An empty food log, so there is something left to do, and a quiet day of steps (short of any goal). */
function quietBackend() {
  const steps: StepsRepository = {
    status: async () => HealthAccess.Connected,
    connect: async () => HealthAccess.Connected,
    getRange: async () => ({ [dayKey()]: 1200 }),
  };
  const backend = {
    ...createMemoryBackend(),
    food: createMemoryFoodRepository([]),
    steps,
  };
  return backend;
}

function Providers({
  backend,
  unwellRepo,
  children,
}: {
  backend: ReturnType<typeof quietBackend>;
  unwellRepo: UnwellDaysRepository;
  children: React.ReactNode;
}) {
  return (
    <SafeAreaProvider initialMetrics={metrics}>
      <ToastProvider>
        <SettingsProvider repo={backend.settings}>
          <WaypointsProvider repo={backend.waypoints}>
            <ViewedDayProvider>
              <FoodProvider repo={backend.food}>
                <WeightProvider repo={backend.weight}>
                  <MedicationProvider repo={backend.medication}>
                    <WaterProvider repo={backend.water}>
                      <MoodProvider repo={backend.mood}>
                        <MovementProvider repo={backend.movement}>
                          <UnwellDaysProvider repo={unwellRepo}>
                            <ActivityProvider
                              steps={backend.steps}
                              restDays={backend.restDays}
                            >
                              <DayNotesProvider repo={backend.dayNotes}>
                                <SleepProvider repo={backend.sleep}>
                                  {children}
                                </SleepProvider>
                              </DayNotesProvider>
                            </ActivityProvider>
                          </UnwellDaysProvider>
                        </MovementProvider>
                      </MoodProvider>
                    </WaterProvider>
                  </MedicationProvider>
                </WeightProvider>
              </FoodProvider>
            </ViewedDayProvider>
          </WaypointsProvider>
        </SettingsProvider>
      </ToastProvider>
    </SafeAreaProvider>
  );
}

let activity: ReturnType<typeof useActivity>;
let settings: ReturnType<typeof useSettings>;
let weight: ReturnType<typeof useWeight>;
function Grab() {
  activity = useActivity();
  settings = useSettings();
  weight = useWeight();
  return null;
}

async function open(unwellDays: string[] = []) {
  const backend = quietBackend();
  const unwellRepo = createMemoryUnwellDaysRepository();
  await Promise.all(unwellDays.map((d) => unwellRepo.add(d)));
  const ui = render(
    <Providers backend={backend} unwellRepo={unwellRepo}>
      <Grab />
      <TodayScreen />
    </Providers>,
  );
  await waitFor(() => expect(activity?.ready).toBe(true));
  return ui;
}

const IRON = {
  id: 'iron',
  name: 'Iron',
  at: 1200,
  frequency: Frequency.Daily,
  weekday: 1,
  remind: false,
};

describe('Today on an unwell day', () => {
  it('keeps everything logged under "Today so far", without the meal actions', async () => {
    const ui = await open([dayKey()]);
    await waitFor(() => expect(settings.ready).toBe(true));
    act(() => settings.updateSettings({ trackWeight: true }));
    act(() => weight.addWeightEntry(150));
    await waitFor(() => expect(ui.getByText('Today so far')).toBeTruthy());
    expect(ui.getByText('Weighed in')).toBeTruthy();
    expect(ui.queryByText('Log breakfast')).toBeNull();
  });

  it('keeps medication due, and hides the meals until "Log something"', async () => {
    const ui = await open([dayKey()]);
    await waitFor(() => expect(settings.ready).toBe(true));
    act(() => settings.updateSettings({ medications: [IRON] }));
    await waitFor(() => expect(ui.getByText('Take Iron')).toBeTruthy());
    expect(ui.queryByText('Log breakfast')).toBeNull();

    fireEvent.press(ui.getByText('Log something'));
    await waitFor(() => expect(ui.getByText('Log breakfast')).toBeTruthy());
    expect(ui.getByText('Take Iron')).toBeTruthy();
  });

  it('asks, and marks nothing until it is tapped', async () => {
    const ui = await open();
    await waitFor(() => expect(ui.getByText('Unwell today?')).toBeTruthy());
    expect(ui.queryByText('Your streak is safe.')).toBeNull();
    expect(ui.getByText('Left to do')).toBeTruthy();
  });

  it('shrinks to medication, water and the check-in, with logging one tap away', async () => {
    const ui = await open();
    await waitFor(() => expect(ui.getByText('Unwell today?')).toBeTruthy());

    fireEvent.press(ui.getByText('Unwell today?'));
    await waitFor(() =>
      expect(ui.getByText('Your streak is safe.')).toBeTruthy(),
    );
    expect(ui.getByText('Unwell')).toBeTruthy();
    expect(ui.queryByText('Unwell today?')).toBeNull();
    expect(ui.queryByText('Left to do')).toBeNull();
    expect(ui.queryByText('Log breakfast')).toBeNull();
    expect(ui.queryByText('Log weight')).toBeNull();

    fireEvent.press(ui.getByText('Log something'));
    await waitFor(() => expect(ui.getByText('Log breakfast')).toBeTruthy());
    expect(ui.getByText('Unwell')).toBeTruthy(); // still unwell
  });

  it('opens on the calm card when today is already marked, and can be cleared', async () => {
    const ui = await open([dayKey()]);
    await waitFor(() =>
      expect(ui.getByText('Your streak is safe.')).toBeTruthy(),
    );
    expect(ui.getByText('Mark tomorrow too')).toBeTruthy();

    fireEvent.press(ui.getByText('Clear unwell day'));
    await waitFor(() => expect(ui.getByText('Left to do')).toBeTruthy());
    expect(ui.queryByText('Your streak is safe.')).toBeNull();
    expect(ui.getByText('Unwell today?')).toBeTruthy();
  });

  it('marks tomorrow too, once', async () => {
    const ui = await open([dayKey()]);
    await waitFor(() => expect(ui.getByText('Mark tomorrow too')).toBeTruthy());
    fireEvent.press(ui.getByText('Mark tomorrow too'));
    await waitFor(() => expect(ui.queryByText('Mark tomorrow too')).toBeNull());
  });

  it('shows the ramp the day after, with the eased goal and the day it is full', async () => {
    const ui = await open([addDays(dayKey(), -1)]);
    await waitFor(() => expect(activity?.easingToday).toBe(true));
    expect(ui.getByText(/Step goal today: .*, rising to .* by /)).toBeTruthy();
  });
});
