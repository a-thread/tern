import React from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { act, renderHook, waitFor } from '@testing-library/react-native';

import { createMemoryBackend, type Backend } from '../../BackendContext';
import { ToastProvider } from '@shared/state/ToastContext';
import { addDays, dayKey } from '@shared/utils/date';
import { SettingsProvider, useSettings } from '../settings/SettingsContext';
import { WaypointsProvider, useWaypoints } from '../waypoints/WaypointsContext';
import { FoodProvider } from '../food/FoodContext';
import { ActivityProvider, useActivity } from '../activity/ActivityContext';
import { createUnavailableStepsRepository } from '../activity/steps.repository';
import { DayState } from '@shared/models/dayState';
import {
  Activity,
  Effort,
  MovementSource,
  type MovementEntry,
} from './models/movementEntry';
import { MovementProvider, useMovement } from './MovementContext';
import {
  createMemoryMovementRepository,
  createMemoryWorkoutsSource,
} from './movement.repository';
import { UnwellDaysProvider } from '@/domain/unwell-days/UnwellDaysContext';
import { createMemoryUnwellDaysRepository } from '@/domain/unwell-days/unwellDays.repository';

async function setup() {
  // No steps at all, so only movement can make today a goal day.
  const backend: Backend = {
    ...createMemoryBackend(),
    steps: createUnavailableStepsRepository(),
  };
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <ToastProvider>
      <SettingsProvider repo={backend.settings}>
        <WaypointsProvider repo={backend.waypoints}>
          <FoodProvider repo={backend.food}>
            <MovementProvider repo={backend.movement}>
              <UnwellDaysProvider repo={createMemoryUnwellDaysRepository()}>
                <ActivityProvider
                  steps={backend.steps}
                  restDays={backend.restDays}
                >
                  {children}
                </ActivityProvider>
              </UnwellDaysProvider>
            </MovementProvider>
          </FoodProvider>
        </WaypointsProvider>
      </SettingsProvider>
    </ToastProvider>
  );
  const hook = renderHook(
    () => ({
      movement: useMovement(),
      activity: useActivity(),
      points: useWaypoints(),
      settings: useSettings(),
    }),
    { wrapper },
  );
  await waitFor(() => {
    expect(hook.result.current.movement.ready).toBe(true);
    expect(hook.result.current.activity.ready).toBe(true);
    expect(hook.result.current.points.ready).toBe(true);
  });
  await act(async () =>
    hook.result.current.settings.updateSettings({ trackMovement: true }),
  );
  return hook;
}

const today = () => dayKey();

describe('MovementProvider', () => {
  it('logs movement for today and yesterday, but not before', async () => {
    const { result } = await setup();
    let ok = false;
    await act(async () => {
      ok = result.current.movement.add({
        day: today(),
        activity: Activity.Swim,
        minutes: 20,
        effort: null,
      });
    });
    expect(ok).toBe(true);
    await act(async () => {
      ok = result.current.movement.add({
        day: addDays(today(), -1),
        activity: Activity.Walk,
        minutes: 15,
        effort: Effort.Easy,
      });
    });
    expect(ok).toBe(true);
    await act(async () => {
      ok = result.current.movement.add({
        day: addDays(today(), -2),
        activity: Activity.Walk,
        minutes: 15,
        effort: null,
      });
    });
    expect(ok).toBe(false);
    expect(result.current.movement.todayMinutes).toBe(20);
    expect(result.current.movement.minutesByDay[addDays(today(), -1)]).toBe(15);
  });

  it('earns the movement waypoint, and makes a goal day at the minutes goal', async () => {
    const { result } = await setup();
    const before = result.current.points.waypoints;

    await act(async () => {
      result.current.movement.add({
        day: today(),
        activity: Activity.Swim,
        minutes: 20,
        effort: null,
      });
    });
    await waitFor(() =>
      expect(result.current.points.waypoints).toBe(before + 10),
    );
    expect(result.current.activity.week.find((d) => d.isToday)?.state).not.toBe(
      DayState.Goal,
    );

    await act(async () => {
      result.current.movement.add({
        day: today(),
        activity: Activity.Bike,
        minutes: 15,
        effort: null,
      });
    });
    // 35 minutes passes the default 30: a goal day, and its 40 waypoints.
    await waitFor(() =>
      expect(result.current.activity.week.find((d) => d.isToday)?.state).toBe(
        DayState.Goal,
      ),
    );
    await waitFor(() =>
      expect(result.current.points.waypoints).toBe(before + 50),
    );
  });

  it('takes it all back when the movement is removed', async () => {
    const { result } = await setup();
    const before = result.current.points.waypoints;
    await act(async () => {
      result.current.movement.add({
        day: today(),
        activity: Activity.Strength,
        minutes: 40,
        effort: Effort.Hard,
      });
    });
    await waitFor(() =>
      expect(result.current.points.waypoints).toBe(before + 50),
    );

    const id = result.current.movement.entries[0].id;
    await act(async () => result.current.movement.remove(id));
    await waitFor(() => expect(result.current.points.waypoints).toBe(before));
    expect(result.current.activity.week.find((d) => d.isToday)?.state).not.toBe(
      DayState.Goal,
    );
  });

  it('changes logged movement, and the goal day follows the new minutes', async () => {
    const { result } = await setup();
    await act(async () => {
      result.current.movement.add({
        day: today(),
        activity: Activity.Strength,
        minutes: 10,
        effort: Effort.Easy,
      });
    });
    const id = result.current.movement.entries[0].id;
    let ok = false;
    await act(async () => {
      ok = result.current.movement.update(id, {
        minutes: 75,
        effort: Effort.Hard,
      });
    });
    expect(ok).toBe(true);
    expect(result.current.movement.entries[0]).toMatchObject({
      id,
      minutes: 75,
      effort: Effort.Hard,
    });
    expect(result.current.movement.todayMinutes).toBe(75);
  });

  it("won't change an entry to an impossible length, or one that doesn't exist", async () => {
    const { result } = await setup();
    await act(async () => {
      result.current.movement.add({
        day: today(),
        activity: Activity.Swim,
        minutes: 20,
        effort: null,
      });
    });
    const id = result.current.movement.entries[0].id;
    let ok = true;
    await act(async () => {
      ok = result.current.movement.update(id, { minutes: 0, effort: null });
    });
    expect(ok).toBe(false);
    await act(async () => {
      ok = result.current.movement.update('nope', {
        minutes: 30,
        effort: null,
      });
    });
    expect(ok).toBe(false);
    expect(result.current.movement.todayMinutes).toBe(20);
  });

  it('logs walks and runs without counting them toward a goal day, since steps already do', async () => {
    const { result } = await setup();
    const before = result.current.points.waypoints;
    await act(async () => {
      result.current.movement.add({
        day: today(),
        activity: Activity.Walk,
        minutes: 45,
        effort: null,
      });
      result.current.movement.add({
        day: today(),
        activity: Activity.Run,
        minutes: 30,
        effort: null,
      });
    });
    await waitFor(() =>
      expect(result.current.points.waypoints).toBe(before + 10),
    );
    expect(result.current.movement.todayMinutes).toBe(75);
    expect(result.current.movement.todayGoalMinutes).toBe(0);
    expect(result.current.activity.week.find((d) => d.isToday)?.state).not.toBe(
      DayState.Goal,
    );
  });

  it('shows nothing and counts nothing while tracking is off', async () => {
    const { result } = await setup();
    await act(async () => {
      result.current.movement.add({
        day: today(),
        activity: Activity.Run,
        minutes: 40,
        effort: null,
      });
    });
    await act(async () =>
      result.current.settings.updateSettings({ trackMovement: false }),
    );
    expect(result.current.movement.entries).toEqual([]);
    expect(result.current.movement.todayMinutes).toBe(0);
    expect(result.current.activity.week.find((d) => d.isToday)?.state).not.toBe(
      DayState.Goal,
    );
  });
});

describe('MovementProvider with health-app workouts', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('never counts a read that lands after Workouts was switched off', async () => {
    let finish: (list: MovementEntry[]) => void = () => {};
    const workouts = createMemoryWorkoutsSource();
    await workouts.connect();
    const backend = createMemoryBackend();
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ToastProvider>
        <SettingsProvider repo={backend.settings}>
          <WaypointsProvider repo={backend.waypoints}>
            <MovementProvider repo={backend.movement} workouts={workouts}>
              {children}
            </MovementProvider>
          </WaypointsProvider>
        </SettingsProvider>
      </ToastProvider>
    );
    const { result } = renderHook(
      () => ({ movement: useMovement(), settings: useSettings() }),
      { wrapper },
    );
    await waitFor(() => expect(result.current.movement.ready).toBe(true));
    jest
      .spyOn(workouts, 'getRange')
      .mockImplementation(() => new Promise((resolve) => (finish = resolve)));
    await act(async () =>
      result.current.settings.updateSettings({
        trackMovement: true,
        healthData: { readSteps: true, readWorkouts: true, readSleep: true },
      }),
    );
    await act(async () =>
      result.current.settings.updateSettings({
        healthData: { readSteps: true, readWorkouts: false, readSleep: true },
      }),
    );
    await act(async () =>
      finish([
        {
          id: 'hc-late',
          day: dayKey(),
          activity: Activity.Swim,
          minutes: 40,
          effort: null,
          source: MovementSource.HealthConnect,
          loggedAt: new Date().toISOString(),
        },
      ]),
    );
    expect(
      result.current.movement.entries.some((e) => e.id === 'hc-late'),
    ).toBe(false);
  });

  it('re-reads only the health app on return, checks access even with Workouts off, and keeps manual entries', async () => {
    const listeners: ((state: AppStateStatus) => void)[] = [];
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_, fn) => {
      listeners.push(fn as (state: AppStateStatus) => void);
      return { remove: () => {} } as ReturnType<
        typeof AppState.addEventListener
      >;
    });
    const repo = createMemoryMovementRepository();
    const manualLoads = jest.spyOn(repo, 'load');
    const workouts = createMemoryWorkoutsSource();
    const statusChecks = jest.spyOn(workouts, 'status');
    const backend = createMemoryBackend();
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ToastProvider>
        <SettingsProvider repo={backend.settings}>
          <WaypointsProvider repo={backend.waypoints}>
            <MovementProvider repo={repo} workouts={workouts}>
              {children}
            </MovementProvider>
          </WaypointsProvider>
        </SettingsProvider>
      </ToastProvider>
    );
    const { result } = renderHook(
      () => ({ movement: useMovement(), settings: useSettings() }),
      { wrapper },
    );
    await waitFor(() => expect(result.current.movement.ready).toBe(true));
    await act(async () =>
      result.current.settings.updateSettings({
        trackMovement: true,
        healthData: { readSteps: true, readWorkouts: false, readSleep: true },
      }),
    );

    const loadsBefore = manualLoads.mock.calls.length;
    const checksBefore = statusChecks.mock.calls.length;
    await act(async () => listeners.forEach((fn) => fn('active')));
    expect(statusChecks.mock.calls.length).toBeGreaterThan(checksBefore);
    expect(manualLoads.mock.calls.length).toBe(loadsBefore);

    // With Workouts on, coming back re-reads the health app but not the manual list.
    await act(async () => {
      await result.current.settings.updateSettings({
        healthData: { readSteps: true, readWorkouts: true, readSleep: true },
      });
    });
    await act(async () => {
      await result.current.movement.connectWorkouts();
    });
    const reads = jest.spyOn(workouts, 'getRange');
    const loadsNow = manualLoads.mock.calls.length;
    await act(async () => listeners.forEach((fn) => fn('active')));
    expect(reads).toHaveBeenCalled();
    expect(manualLoads.mock.calls.length).toBe(loadsNow);

    await act(async () => {
      result.current.movement.add({
        day: dayKey(),
        activity: Activity.Swim,
        minutes: 20,
        effort: null,
      });
      listeners.forEach((fn) => fn('active'));
    });
    expect(result.current.movement.todayMinutes).toBe(20);
  });
});
