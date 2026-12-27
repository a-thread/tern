import React from 'react';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { createMemoryBackend } from '../BackendContext';
import { ToastProvider } from '@shared/state/ToastContext';
import { ViewedDayProvider } from '@shared/state/ViewedDayContext';
import { dayKey } from '@shared/utils/date';
import { FoodProvider } from '../domain/food/FoodContext';
import { createMemoryFoodRepository } from '../domain/food/food.repository';
import { WaypointsProvider } from '../domain/waypoints/WaypointsContext';
import { SettingsProvider } from '../domain/settings/SettingsContext';
import { WeightProvider } from '../domain/weight/WeightContext';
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
import { RestScenes } from './models/restScene';
import TodayScreen from './TodayScreen';
import { UnwellDaysProvider } from '../domain/unwell-days/UnwellDaysContext';
import {
  createMemoryUnwellDaysRepository,
  type UnwellDaysRepository,
} from '../domain/unwell-days/unwellDays.repository';

// With reduce motion on nothing flies or loops, so the scene is easy to test: it is just
// there, or not.
jest.mock(
  '../domain/subscription/SubscriptionContext',
  () =>
    jest.requireActual('../domain/subscription/subscription.mock')
      .subscriptionContextMock,
);
jest.mock('@shared/hooks/useReduceMotion', () => ({
  useReduceMotion: () => false,
}));
// The real sheet closes with a native-driver animation that never finishes under jest.
jest.mock('@shared/components/ui/BottomSheet', () => ({
  BottomSheet: ({
    visible,
    children,
  }: {
    visible: boolean;
    children: React.ReactNode;
  }) => (visible ? children : null),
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
function quietBackend(restDays: string[] = []) {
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
  restDays.forEach((d) => backend.restDays.add(d));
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
function Grab() {
  activity = useActivity();
  return null;
}

async function open(unwellDays: string[] = [], restDays: string[] = []) {
  const backend = quietBackend(restDays);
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

const ENTRY = 'Rest or unwell today?';

const wait = (ms: number) =>
  act(async () => {
    await new Promise((r) => setTimeout(r, ms));
  });

describe('the tern on an unwell day, with motion on', () => {
  it('flies off when the day is cleared, then the sky card comes back', async () => {
    const ui = await open([dayKey()]);
    await waitFor(() =>
      expect(ui.getByText("Undo today's unwell day")).toBeTruthy(),
    );

    fireEvent.press(ui.getByText("Undo today's unwell day"));
    await act(async () => {});
    expect(ui.queryByTestId('rest-scene')).toBeTruthy(); // still there, taking off
    expect(ui.queryByText("Undo today's unwell day")).toBeNull();
    expect(ui.queryByText('Left to do')).toBeNull(); // the lists wait for it

    await wait(RestScenes.FLIGHT_MS + 800);
    expect(ui.queryByTestId('rest-scene')).toBeNull();
    expect(ui.getByText(ENTRY)).toBeTruthy();
  }, 20000);

  it('swaps a rest day for an unwell one with the tern staying on the log', async () => {
    const ui = await open([], [dayKey()]);
    await waitFor(() => expect(ui.getByText('Rest day')).toBeTruthy());
    expect(activity.storedRestDays.has(dayKey())).toBe(true);
    const scene = ui.getByTestId('rest-scene');

    fireEvent.press(ui.getByText('Unwell instead?'));
    await act(async () => {});
    // Straight to the unwell card: no take-off, the same scene, and the rest day is gone.
    expect(ui.getByText('Unwell')).toBeTruthy();
    expect(ui.queryByText('Rest day')).toBeNull();
    expect(ui.getByTestId('rest-scene')).toBe(scene);
    expect(activity.storedRestDays.has(dayKey())).toBe(false);

    // Undoing it brings the rest day back, again without a flight.
    fireEvent.press(ui.getByText('Undo'));
    await waitFor(() => expect(ui.getByText('Rest day')).toBeTruthy());
    expect(activity.storedRestDays.has(dayKey())).toBe(true);
    expect(ui.getByTestId('rest-scene')).toBe(scene);
  }, 20000);
});
