import React from 'react';
import { act, render, waitFor } from '@testing-library/react-native';

import { AppProviders } from './AppProviders';
import {
  BackendProvider,
  createMemoryBackend,
  type Backend,
} from './BackendContext';
import { createMemoryWaypointsRepository } from './domain/waypoints/waypoints.repository';
import { HealthAccess } from './domain/health/models/healthAccess';
import { initialSettings, phoneSettings } from './domain/settings/models/appSettings';
import { StreakBonuses, WaypointSource } from './domain/waypoints/models/waypoint';
import {
  Activity,
  Effort,
  MovementSource,
} from './domain/movement/models/movementEntry';
import { useActivity } from './domain/activity/ActivityContext';
import { useMood } from './domain/mood/MoodContext';
import { useWeight } from './domain/weight/WeightContext';
import { ToastProvider } from '@shared/state/ToastContext';
import { addDays, dayKey } from '@shared/utils/date';

jest.mock('./RemindersSync', () => ({ RemindersSync: () => null }));
jest.mock('./SyncRefresh', () => ({ SyncRefresh: () => null }));

const today = dayKey();
const fail = () => Promise.reject(new Error('unreadable'));

type Case = {
  read: string;
  award: WaypointSource;
  seed: (b: Backend) => Promise<unknown>;
  breakRead: (b: Backend) => void;
  steps?: number;
};

const logWater = (b: Backend) =>
  b.water.add({
    id: 'w',
    oz: 50,
    loggedOn: today,
    loggedAt: new Date().toISOString(),
  });

const CASES: Case[] = [
  {
    read: 'weight',
    award: WaypointSource.Weight,
    seed: (b) =>
      b.weight.add({
        id: 'w',
        lb: 180,
        loggedAt: new Date().toISOString(),
      }),
    breakRead: (b) => (b.weight.load = fail),
  },
  {
    read: 'medication',
    award: WaypointSource.Medication,
    seed: (b) => b.medication.take('m', today),
    breakRead: (b) => (b.medication.load = fail),
  },
  {
    read: 'mood',
    award: WaypointSource.Mood,
    seed: (b) => b.mood.save({ day: today, mood: 5, stress: 5 }),
    breakRead: (b) => (b.mood.load = fail),
  },
  {
    read: 'movement',
    award: WaypointSource.Movement,
    seed: (b) =>
      b.movement.add({
        id: 'mv',
        day: today,
        activity: Activity.Yoga,
        minutes: 60,
        effort: Effort.Easy,
        distanceM: null,
        steps: null,
        loggedAt: new Date().toISOString(),
        source: MovementSource.Manual,
      }),
    breakRead: (b) => (b.movement.load = fail),
  },
  {
    read: 'workouts',
    award: WaypointSource.Movement,
    seed: async (b) =>
      (b.workouts = {
        status: async () => HealthAccess.Connected,
        connect: async () => HealthAccess.Connected,
        getRange: async () => [
          {
            id: 'hc',
            day: today,
            activity: Activity.Yoga,
            minutes: 60,
            effort: Effort.Easy,
            distanceM: null,
            steps: null,
            loggedAt: new Date().toISOString(),
            source: MovementSource.HealthConnect,
          },
        ],
      }),
    breakRead: (b) => (b.workouts!.getRange = fail),
  },
  {
    read: 'rest days',
    award: WaypointSource.Rest,
    seed: (b) => b.restDays.add(today),
    breakRead: (b) => (b.restDays.load = fail),
  },
  {
    read: 'steps',
    award: WaypointSource.Steps,
    seed: async () => {},
    steps: 6000,
    breakRead: (b) => (b.steps.getRange = fail),
  },
  {
    // Yesterday unwell eases today's goal enough for these steps to reach it.
    read: 'unwell days',
    award: WaypointSource.Steps,
    seed: (b) => b.unwellDays.add(addDays(today, -1)),
    steps: 3000,
    breakRead: (b) => (b.unwellDays.load = fail),
  },
  {
    // The saved water goal is under the default one. Water is on by default on a phone.
    read: 'settings',
    award: WaypointSource.Water,
    seed: logWater,
    breakRead: (b) => {
      b.settingsDefaults = phoneSettings;
      b.settings.load = fail;
    },
  },
];

async function open(backend: Backend, child: React.ReactNode = null) {
  let shown = false;
  function Shown() {
    shown = true;
    return null;
  }
  const app = render(
    <ToastProvider>
      <BackendProvider backend={backend}>
        <AppProviders>
          <Shown />
          {child}
        </AppProviders>
      </BackendProvider>
    </ToastProvider>,
  );
  // The child renders once the loading screen is gone; the awards' effects follow.
  await waitFor(() => expect(shown).toBe(true));
  await act(async () => {});
  return app;
}

describe('an earned award when a read fails', () => {
  beforeEach(() => jest.spyOn(console, 'warn').mockImplementation(() => {}));
  afterEach(() => jest.restoreAllMocks());

  it.each(CASES)('is kept: $read', async (c) => {
    const backend = createMemoryBackend();
    backend.waypoints = createMemoryWaypointsRepository(0, [], []);
    backend.steps = {
      ...backend.steps,
      status: async () => HealthAccess.Connected,
      getRange: async () => (c.steps ? { [today]: c.steps } : {}),
    };
    await backend.settings.save({
      ...(await backend.settings.load())!,
      trackWeight: true,
      trackMood: true,
      trackWater: true,
      trackMovement: true,
      waterGoalOz: 40,
      stepGoal: 5000,
      stepGoalHistory: [],
      medications: [{ id: 'm', name: 'Iron', at: 0 }],
    } as never);
    await c.seed(backend);

    const award = jest.spyOn(backend.waypoints, 'award');
    const first = await open(backend);
    expect(award.mock.calls.map(([source]) => source)).toContain(c.award);
    first.unmount();

    c.breakRead(backend);
    const revoke = jest.spyOn(backend.waypoints, 'revoke');
    await open(backend);

    expect(revoke.mock.calls.map(([source]) => source)).not.toContain(c.award);
  });

  it('is still paid for what was logged when workouts cannot be read', async () => {
    const backend = createMemoryBackend();
    backend.waypoints = createMemoryWaypointsRepository(0, [], []);
    backend.workouts = {
      status: async () => HealthAccess.Connected,
      connect: async () => HealthAccess.Connected,
      getRange: fail,
    };
    await backend.settings.save({
      ...initialSettings,
      trackMovement: true,
    });
    await backend.movement.add({
      id: 'mv',
      day: today,
      activity: Activity.Yoga,
      minutes: 60,
      effort: Effort.Easy,
      distanceM: null,
      steps: null,
      loggedAt: new Date().toISOString(),
      source: MovementSource.Manual,
    });
    const award = jest.spyOn(backend.waypoints, 'award');

    await open(backend);

    const paid = award.mock.calls.map(([source]) => source);
    expect(paid).toContain(WaypointSource.Movement);
    expect(paid).toContain(WaypointSource.Steps);
  });

  // What was just logged is proof on its own, whatever else couldn't be read.
  it.each([
    {
      read: 'mood',
      award: WaypointSource.Mood,
      breakRead: (b: Backend) => (b.mood.load = fail),
    },
    {
      read: 'weight',
      award: WaypointSource.Weight,
      breakRead: (b: Backend) => (b.weight.load = fail),
    },
    {
      read: 'rest days',
      award: WaypointSource.Rest,
      breakRead: (b: Backend) => (b.restDays.load = fail),
    },
  ])('is still paid for what is logged after $read fail to load', async (c) => {
    const backend = createMemoryBackend();
    backend.waypoints = createMemoryWaypointsRepository(0, [], []);
    await backend.settings.save({
      ...initialSettings,
      trackMood: true,
      trackWeight: true,
    });
    c.breakRead(backend);
    const award = jest.spyOn(backend.waypoints, 'award');
    const log: Partial<Record<WaypointSource, () => void>> = {};
    function Logger() {
      const { checkIn } = useMood();
      const { addWeightEntry } = useWeight();
      const { takeRestDay } = useActivity();
      log[WaypointSource.Mood] = () => checkIn(5, 5);
      log[WaypointSource.Weight] = () => addWeightEntry(180);
      log[WaypointSource.Rest] = () => takeRestDay();
      return null;
    }
    await open(backend, <Logger />);

    await act(async () => log[c.award]!());

    expect(award.mock.calls.map(([source]) => source)).toContain(c.award);
  });

  it("isn't paid a streak bonus worked out from a history with days unread", async () => {
    const [milestone] = StreakBonuses.MILESTONES;
    const backend = createMemoryBackend();
    backend.waypoints = createMemoryWaypointsRepository(0, [], []);
    // An unwell day with no steps, then one more goal day than the first milestone before it.
    const unwell = addDays(today, -milestone.days);
    await backend.unwellDays.add(unwell);
    const steps = Object.fromEntries(
      Array.from({ length: milestone.days * 2 }, (_, i) => addDays(today, -i))
        .filter((day) => day !== unwell)
        .map((day) => [day, 9000]),
    );
    backend.steps = {
      ...backend.steps,
      status: async () => HealthAccess.Connected,
      getRange: async () => steps,
    };
    await backend.settings.save({
      ...initialSettings,
      stepGoal: 5000,
      restDaysPerWeek: 0,
    });
    backend.unwellDays.load = fail;
    const award = jest.spyOn(backend.waypoints, 'award');

    await open(backend);

    const paid = award.mock.calls.map(([source]) => source);
    expect(paid).toContain(WaypointSource.Steps);
    expect(paid).not.toContain(WaypointSource.Streak);
  });
});
