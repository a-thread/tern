import React from 'react';
import {
  act,
  fireEvent,
  render,
  renderHook,
  waitFor,
} from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { createMemoryBackend } from '../BackendContext';
import { ToastProvider } from '@shared/state/ToastContext';
import {
  ViewedDayProvider,
  useViewedDay,
} from '@shared/state/ViewedDayContext';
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
import { UnwellDayWindow } from '../domain/unwell-days/models/unwellDayWindow';
import { useUnwellDay } from './hooks/useUnwellDay';
import { useCalmDay, CalmKind } from './hooks/useCalmDay';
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
  useReduceMotion: () => true,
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
let settings: ReturnType<typeof useSettings>;
let weight: ReturnType<typeof useWeight>;
function Grab() {
  activity = useActivity();
  settings = useSettings();
  weight = useWeight();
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

const IRON = {
  id: 'iron',
  name: 'Iron',
  at: 1200,
  frequency: Frequency.Daily,
  weekday: 1,
  remind: false,
};

const ENTRY = 'Rest or unwell today?';

/** Opens the sheet from the line under the week strip and picks a row. */
async function pickFromSheet(ui: ReturnType<typeof render>, row: string) {
  fireEvent.press(ui.getByText(ENTRY));
  await waitFor(() =>
    expect(
      ui.getByText('Reminders stay quiet, except medication.'),
    ).toBeTruthy(),
  );
  fireEvent.press(ui.getByText(row));
}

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

  it('explains rest and unwell in a sheet, and takes a rest day from it', async () => {
    const ui = await open();
    await waitFor(() => expect(ui.getByText(ENTRY)).toBeTruthy());
    fireEvent.press(ui.getByText(ENTRY));
    await waitFor(() =>
      expect(ui.getByText(/left this week\. Holds your streak\./)).toBeTruthy(),
    );
    expect(ui.getByText('No limit. Holds your streak.')).toBeTruthy();

    fireEvent.press(ui.getByText('Rest day'));
    await waitFor(() => expect(ui.getByText(/Nothing you need/)).toBeTruthy(), {
      timeout: 3000,
    });
    expect(activity.todayIsRest).toBe(true);
  });

  it('asks, and marks nothing until it is tapped', async () => {
    const ui = await open();
    await waitFor(() => expect(ui.getByText(ENTRY)).toBeTruthy());
    expect(ui.queryByText('Your streak is safe.')).toBeNull();
    expect(ui.getByText('Left to do')).toBeTruthy();
  });

  it('shrinks to medication, water and the check-in, with logging one tap away', async () => {
    const ui = await open();
    await waitFor(() => expect(ui.getByText(ENTRY)).toBeTruthy());

    await pickFromSheet(ui, 'Unwell');
    await waitFor(
      () => expect(ui.getByText('Your streak is safe.')).toBeTruthy(),
      { timeout: 3000 },
    );
    expect(ui.getByText('Unwell')).toBeTruthy();
    expect(ui.queryByText(ENTRY)).toBeNull();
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

    fireEvent.press(ui.getByText("Undo today's unwell day"));
    await waitFor(() => expect(ui.getByText('Left to do')).toBeTruthy());
    expect(ui.queryByText('Your streak is safe.')).toBeNull();
    expect(ui.getByText(ENTRY)).toBeTruthy();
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

describe('rest and unwell days list things in the same order', () => {
  /** The screen's words, top to bottom. */
  const words = (node: unknown): string[] => {
    if (typeof node === 'string') return [node];
    if (Array.isArray(node)) return node.flatMap(words);
    const children = (node as { children?: unknown } | null)?.children;
    return children ? words(children) : [];
  };
  const order = (ui: ReturnType<typeof render>) => {
    const all = words(ui.toJSON());
    return [all.indexOf('Log something'), all.indexOf('Today so far')];
  };

  it('puts "Log something" above "Today so far" on both', async () => {
    for (const [unwellDays, restDays] of [
      [[dayKey()], []],
      [[], [dayKey()]],
    ]) {
      const ui = await open(unwellDays, restDays);
      await waitFor(() => expect(ui.getByText('Log something')).toBeTruthy());
      await waitFor(() => expect(settings.ready).toBe(true));
      act(() => settings.updateSettings({ trackWeight: true }));
      act(() => weight.addWeightEntry(150));
      await waitFor(() => expect(ui.getByText('Today so far')).toBeTruthy());
      const [link, summary] = order(ui);
      expect(link).toBeGreaterThan(-1);
      expect(link).toBeLessThan(summary);
      ui.unmount();
    }
  });
});

describe('the unwell day hooks', () => {
  async function setup(unwellDays: string[] = [], restDays: string[] = []) {
    const backend = quietBackend(restDays);
    const unwellRepo = createMemoryUnwellDaysRepository();
    await Promise.all(unwellDays.map((d) => unwellRepo.add(d)));
    const hook = renderHook(
      () => ({
        unwell: useUnwellDay(),
        calm: useCalmDay(),
        viewed: useViewedDay(),
        activity: useActivity(),
      }),
      {
        wrapper: ({ children }) => (
          <Providers backend={backend} unwellRepo={unwellRepo}>
            {children}
          </Providers>
        ),
      },
    );
    await waitFor(() => expect(hook.result.current.activity.ready).toBe(true));
    return hook;
  }

  it('can edit today and a week back, not a day earlier or ahead', async () => {
    const { result } = await setup();
    expect(result.current.unwell.canEdit).toBe(true);

    act(() =>
      result.current.viewed.setDay(
        addDays(dayKey(), -UnwellDayWindow.BACK_DAYS),
      ),
    );
    expect(result.current.unwell.canEdit).toBe(true);

    act(() =>
      result.current.viewed.setDay(
        addDays(dayKey(), -UnwellDayWindow.BACK_DAYS - 1),
      ),
    );
    expect(result.current.unwell.canEdit).toBe(false);

    act(() => result.current.viewed.setDay(addDays(dayKey(), 1)));
    expect(result.current.unwell.canEdit).toBe(false);
  });

  it('marks and clears the viewed day, and marks tomorrow too', async () => {
    const { result } = await setup();
    act(() => result.current.unwell.mark());
    await waitFor(() => expect(result.current.unwell.isUnwell).toBe(true));
    act(() => result.current.unwell.keepTomorrow());
    await waitFor(() =>
      expect(result.current.unwell.tomorrowMarked).toBe(true),
    );
    act(() => result.current.unwell.clear());
    await waitFor(() => expect(result.current.unwell.isUnwell).toBe(false));
  });

  it('drops the rest day it replaces, and keeps the tern settled', async () => {
    const { result } = await setup([], [dayKey()]);
    await waitFor(() => expect(result.current.calm.isRest).toBe(true));
    const leftBefore = result.current.activity.restLeft;

    act(() => result.current.unwell.mark());
    await waitFor(() => expect(result.current.calm.isUnwell).toBe(true));
    expect(result.current.calm).toMatchObject({
      kind: CalmKind.Unwell,
      showScene: true,
      entrance: false,
      leaving: false,
    });
    expect(result.current.activity.storedRestDays.has(dayKey())).toBe(false);
    expect(result.current.activity.restLeft).toBeGreaterThan(leftBefore);
  });

  it('flies in when a day is marked here, and keeps what it was while leaving', async () => {
    const { result } = await setup();
    act(() => result.current.unwell.mark());
    await waitFor(() => expect(result.current.calm.isUnwell).toBe(true));
    expect(result.current.calm.entrance).toBe(true);

    act(() => result.current.unwell.clear());
    await waitFor(() => expect(result.current.calm.leaving).toBe(true));
    expect(result.current.calm).toMatchObject({
      kind: CalmKind.Unwell,
      showScene: true,
    });
    act(() => result.current.calm.finishLeaving());
    expect(result.current.calm.showScene).toBe(false);
  });

  it('opens settled on a day that was already unwell', async () => {
    const { result } = await setup([dayKey()]);
    await waitFor(() => expect(result.current.calm.isUnwell).toBe(true));
    expect(result.current.calm.entrance).toBe(false);
  });
});
