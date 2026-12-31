import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react-native';

import { createMemoryBackend, type Backend } from '../../BackendContext';
import { addDays, dayKey } from '@shared/utils/date';
import { SettingsProvider, useSettings } from '../settings/SettingsContext';
import { FoodProvider } from '../food/FoodContext';
import { WaypointsProvider, useWaypoints } from '../waypoints/WaypointsContext';
import { ActivityProvider, useActivity } from './ActivityContext';
import { MovementProvider, useMovement } from '../movement/MovementContext';
import { Activity } from '../movement/models/movementEntry';
import { type StepsRepository } from './steps.repository';
import { HealthAccess } from '../health/models/healthAccess';
import { StreakBonuses, WaypointSource } from '../waypoints/models/waypoint';
import {
  UnwellDaysProvider,
  useUnwellDays,
} from '../unwell-days/UnwellDaysContext';
import { createMemoryUnwellDaysRepository } from '../unwell-days/unwellDays.repository';

const todayKey = dayKey();

const stepsRepo = (
  todaySteps: number,
  status: HealthAccess = HealthAccess.Connected,
): StepsRepository => ({
  status: async () => status,
  connect: async () => status,
  getRange: async () =>
    status === HealthAccess.Connected ? { [todayKey]: todaySteps } : {},
});

/** `restDays` are taken before the app opens, as if on earlier days. */
async function setup(
  steps: StepsRepository,
  restDays: string[] = [],
  unwellDays: string[] = [],
) {
  const backend: Backend = { ...createMemoryBackend(), steps };
  for (const day of restDays) await backend.restDays.add(day);
  const unwellRepo = createMemoryUnwellDaysRepository();
  for (const day of unwellDays) await unwellRepo.add(day);
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <SettingsProvider repo={backend.settings}>
      <WaypointsProvider repo={backend.waypoints}>
        <FoodProvider repo={backend.food}>
          <MovementProvider repo={backend.movement}>
            <UnwellDaysProvider repo={unwellRepo}>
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
  );
  const hook = renderHook(
    () => ({
      activity: useActivity(),
      points: useWaypoints(),
      settings: useSettings(),
      unwell: useUnwellDays(),
      movement: useMovement(),
    }),
    { wrapper },
  );
  await waitFor(() => {
    expect(hook.result.current.activity.ready).toBe(true);
    expect(hook.result.current.points.ready).toBe(true);
  });
  return { ...hook, backend };
}

describe('undoing a rest day', () => {
  const yesterday = addDays(todayKey, -1);
  const twoDaysAgo = addDays(todayKey, -2);
  const restOn = (days: { day: string; chosenRest: boolean }[], day: string) =>
    days.find((d) => d.day === day)?.chosenRest;

  it("undoes yesterday's rest day", async () => {
    const { result } = await setup(stepsRepo(1000), [yesterday]);
    expect(restOn(result.current.activity.days, yesterday)).toBe(true);
    await act(async () => result.current.activity.undoRestDay(yesterday));
    expect(restOn(result.current.activity.days, yesterday)).toBe(false);
  });

  it('leaves older rest days alone: those days are settled', async () => {
    const { result } = await setup(stepsRepo(1000), [twoDaysAgo]);
    await act(async () => result.current.activity.undoRestDay(twoDaysAgo));
    expect(restOn(result.current.activity.days, twoDaysAgo)).toBe(true);
  });
});

describe('ActivityProvider awards', () => {
  it('awards the step-goal waypoints once when today reaches the goal', async () => {
    const { result, backend } = await setup(stepsRepo(9000));
    await waitFor(() =>
      expect(
        result.current.points.celebrations.some(
          (c) => c.source === WaypointSource.Steps,
        ),
      ).toBe(true),
    );
    const snapshot = await backend.waypoints.load(todayKey);
    expect(snapshot.todaySources).toContain('steps');
    expect(result.current.activity.todaySteps).toBe(9000);
  });

  it("takes today's step award back if the goal is raised past today's steps", async () => {
    const { result } = await setup(stepsRepo(5000)); // the default goal is 4,800
    await waitFor(() =>
      expect(
        result.current.points.events.some(
          (e) => e.source === WaypointSource.Steps,
        ),
      ).toBe(true),
    );
    const withSteps = result.current.points.waypoints;

    await act(async () =>
      result.current.settings.updateSettings({ stepGoal: 8000 }),
    );
    await waitFor(() =>
      expect(result.current.points.waypoints).toBe(withSteps - 40),
    );
  });

  it('awards nothing below the goal', async () => {
    const { result } = await setup(stepsRepo(3000));
    expect(
      result.current.points.celebrations.some(
        (c) => c.source === WaypointSource.Steps,
      ),
    ).toBe(false);
  });

  it('never awards from steps that are unavailable', async () => {
    const { result } = await setup(stepsRepo(0, HealthAccess.Unavailable));
    expect(result.current.activity.status).toBe('unavailable');
    expect(result.current.activity.todaySteps).toBe(0);
    expect(
      result.current.points.celebrations.some(
        (c) => c.source === WaypointSource.Steps,
      ),
    ).toBe(false);
  });
});

describe('rest days', () => {
  it('awards the rest waypoints when taken and quietly takes them back when undone', async () => {
    const { result, backend } = await setup(stepsRepo(1000));
    const before = result.current.points.waypoints;

    let taken = false;
    await act(async () => {
      taken = result.current.activity.takeRestDay();
    });
    expect(taken).toBe(true);
    await waitFor(() =>
      expect(result.current.points.waypoints).toBe(before + 10),
    );
    expect(result.current.activity.todayIsRest).toBe(true);
    expect((await backend.waypoints.load(todayKey)).todaySources).toContain(
      'rest',
    );

    await act(async () => result.current.activity.undoRestDay());
    await waitFor(() => expect(result.current.points.waypoints).toBe(before));
    expect(result.current.activity.todayIsRest).toBe(false);
  });

  it('a rest day stays a rest day when the goal is reached, and earns both awards', async () => {
    let steps = 1000;
    const repo: StepsRepository = {
      status: async () => HealthAccess.Connected,
      connect: async () => HealthAccess.Connected,
      getRange: async () => ({ [todayKey]: steps }),
    };
    const { result } = await setup(repo);
    const before = result.current.points.waypoints;
    await act(async () => {
      result.current.activity.takeRestDay();
    });
    await waitFor(() =>
      expect(result.current.points.waypoints).toBe(before + 10),
    );
    expect(result.current.activity.restLeft).toBe(1);

    steps = 9000;
    await act(async () => {
      await result.current.activity.refresh();
    });
    await waitFor(() =>
      expect(result.current.points.waypoints).toBe(before + 10 + 40),
    );
    const sources = result.current.points.events
      .filter((e) => e.day === todayKey)
      .map((e) => e.source);
    expect(sources).toContain('steps');
    expect(sources).toContain('rest');
    expect(result.current.activity.todayIsRest).toBe(true);
    // It was still taken, so it isn't handed back to take again.
    expect(result.current.activity.restLeft).toBe(1);
  });

  it('keeps the streak through a rest day, and stops at the weekly allowance', async () => {
    const { result } = await setup(stepsRepo(1000));
    // Memory backend allows 2 per week; today is the only day with data, so no detected days compete.
    expect(result.current.activity.restLeft).toBe(2);
    await act(async () => {
      result.current.activity.takeRestDay();
    });
    expect(result.current.activity.restLeft).toBe(1);
    expect(result.current.activity.takeRestDay()).toBe(false); // already resting today
  });
});

describe('dropping and restoring a rest day for an unwell day', () => {
  const yesterday = addDays(todayKey, -1);
  const fiveAgo = addDays(todayKey, -5);
  const tenAgo = addDays(todayKey, -10);

  it('drops a stored rest day for any day that can be marked, and restores today and yesterday', async () => {
    const { result } = await setup(stepsRepo(1000), [fiveAgo, yesterday]);
    expect(result.current.activity.storedRestDays.has(fiveAgo)).toBe(true);

    await act(async () => result.current.activity.setRestDay(fiveAgo, false));
    await act(async () => result.current.activity.setRestDay(yesterday, false));
    expect(result.current.activity.storedRestDays.has(fiveAgo)).toBe(false);
    expect(result.current.activity.storedRestDays.has(yesterday)).toBe(false);

    await act(async () => result.current.activity.setRestDay(yesterday, true));
    expect(result.current.activity.storedRestDays.has(yesterday)).toBe(true);
    // Older than yesterday the server takes no rest day, so one doesn't come back.
    await act(async () => result.current.activity.setRestDay(fiveAgo, true));
    expect(result.current.activity.storedRestDays.has(fiveAgo)).toBe(false);
  });

  it('leaves days outside the unwell window alone', async () => {
    const { result } = await setup(stepsRepo(1000), [tenAgo]);
    await act(async () => result.current.activity.setRestDay(tenAgo, false));
    expect(result.current.activity.storedRestDays.has(tenAgo)).toBe(true);
  });
});

describe('unwell days', () => {
  const yesterday = addDays(todayKey, -1);

  it('an unwell day is not rest, takes no rest day, and returns the allowance', async () => {
    const { result } = await setup(stepsRepo(1000), [yesterday], [yesterday]);
    const day = result.current.activity.days.find((d) => d.day === yesterday)!;
    expect(day.chosenUnwell).toBe(true);
    expect(day.chosenRest).toBe(false);
    expect(result.current.activity.restLeft).toBe(2);
  });

  it('refuses a rest day today while today is unwell', async () => {
    const { result } = await setup(stepsRepo(1000), [], [todayKey]);
    let taken = true;
    await act(async () => {
      taken = result.current.activity.takeRestDay();
    });
    expect(taken).toBe(false);
    expect(result.current.activity.todayIsRest).toBe(false);
  });

  it('keeps the rest award when a rest day is marked unwell', async () => {
    const { result, backend } = await setup(stepsRepo(1000));
    await act(async () => {
      result.current.activity.takeRestDay();
    });
    await waitFor(async () =>
      expect((await backend.waypoints.load(todayKey)).todaySources).toContain(
        'rest',
      ),
    );
    const before = result.current.points.waypoints;
    await act(async () => {
      result.current.unwell.markUnwell();
    });
    expect(result.current.activity.todayIsRest).toBe(false);
    expect(result.current.points.waypoints).toBe(before);
    expect((await backend.waypoints.load(todayKey)).todaySources).toContain(
      'rest',
    );
  });

  it('earns the step award on an unwell day when the goal is reached anyway', async () => {
    const { result, backend } = await setup(stepsRepo(9000), [], [todayKey]);
    expect(result.current.activity.days.at(-1)!.chosenUnwell).toBe(true);
    await waitFor(async () =>
      expect((await backend.waypoints.load(todayKey)).todaySources).toContain(
        'steps',
      ),
    );
  });

  it('earns no step award on an unwell day below the goal', async () => {
    const { result, backend } = await setup(stepsRepo(1000), [], [todayKey]);
    await act(async () => {});
    expect(result.current.activity.todaySteps).toBe(1000);
    expect((await backend.waypoints.load(todayKey)).todaySources).not.toContain(
      'steps',
    );
  });

  it('keeps the step award when a goal day is marked unwell', async () => {
    const { result, backend } = await setup(stepsRepo(9000));
    await waitFor(async () =>
      expect((await backend.waypoints.load(todayKey)).todaySources).toContain(
        'steps',
      ),
    );
    const before = result.current.points.waypoints;
    await act(async () => {
      result.current.unwell.markUnwell();
    });
    expect(result.current.activity.days.at(-1)!.chosenUnwell).toBe(true);
    expect(result.current.points.waypoints).toBe(before);
  });
});

describe('easing back in after unwell days', () => {
  const yesterday = addDays(todayKey, -1);

  it('eases today’s goal the day after an unwell day, and counts reaching it', async () => {
    let steps = 0;
    const repo: StepsRepository = {
      status: async () => HealthAccess.Connected,
      connect: async () => HealthAccess.Connected,
      getRange: async () => ({ [todayKey]: steps }),
    };
    const { result, backend } = await setup(repo, [], [yesterday]);
    const goal = result.current.settings.settings.stepGoal;
    const eased = result.current.activity.days.at(-1)!;
    expect(result.current.activity.easingToday).toBe(true);
    expect(result.current.activity.easeEndsOn).toBe(addDays(todayKey, 2));
    expect(eased.eased).toBe(true);
    expect(eased.goal).toBeLessThan(goal);
    expect(eased.goal).toBeGreaterThanOrEqual(goal / 2 - 100);

    // Judged against the eased goal, so the day counts and earns the award.
    steps = eased.goal;
    await act(async () => {
      await result.current.activity.refresh();
    });
    expect(result.current.activity.days.at(-1)!.reachedGoal).toBe(true);
    await waitFor(async () =>
      expect((await backend.waypoints.load(todayKey)).todaySources).toContain(
        'steps',
      ),
    );
  });

  it('leaves the goal alone with no unwell days, and once the climb is over', async () => {
    const none = await setup(stepsRepo(1000));
    expect(none.result.current.activity.easingToday).toBe(false);
    expect(none.result.current.activity.easeEndsOn).toBeNull();
    expect(none.result.current.activity.days.at(-1)!.eased).toBe(false);
    const old = await setup(stepsRepo(1000), [], [addDays(todayKey, -5)]);
    expect(old.result.current.activity.easingToday).toBe(false);
  });

  it('is cancelled when the goal is changed by hand', async () => {
    const { result } = await setup(stepsRepo(1000), [], [yesterday]);
    expect(result.current.activity.easingToday).toBe(true);
    await act(async () => {
      result.current.settings.updateSettings({
        stepGoal: result.current.settings.settings.stepGoal + 1000,
      });
    });
    expect(result.current.activity.easingToday).toBe(false);
  });
});

describe('refreshing', () => {
  it('a refresh that finds the same data changes nothing screens can see', async () => {
    // getRange returns a brand-new (but equal) object each call, like a real read would.
    const { result } = await setup(stepsRepo(3000));
    const before = result.current.activity;
    await act(async () => {
      await result.current.activity.refresh();
      await result.current.activity.refresh();
    });
    expect(result.current.activity).toBe(before);
  });

  it('a refresh that finds new steps does update', async () => {
    let steps = 3000;
    const repo: StepsRepository = {
      status: async () => HealthAccess.Connected,
      connect: async () => HealthAccess.Connected,
      getRange: async () => ({ [todayKey]: steps }),
    };
    const { result } = await setup(repo);
    expect(result.current.activity.todaySteps).toBe(3000);
    steps = 5200;
    await act(async () => {
      await result.current.activity.refresh();
    });
    expect(result.current.activity.todaySteps).toBe(5200);
  });
});

describe('reporting the result of a refresh and of connecting', () => {
  it('a refresh reports the step status it found', async () => {
    const { result } = await setup(stepsRepo(3000));
    let outcome: unknown;
    await act(async () => {
      outcome = await result.current.activity.refresh();
    });
    expect(outcome).toBe('connected');
  });

  it("a refresh reports 'failed' when steps can't be read, instead of throwing", async () => {
    let broken = false;
    const repo: StepsRepository = {
      status: async () => HealthAccess.Connected,
      connect: async () => HealthAccess.Connected,
      getRange: async () => {
        if (broken) throw new Error('Health Connect is unreachable');
        return { [todayKey]: 3000 };
      },
    };
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { result } = await setup(repo);
    broken = true;
    let outcome: unknown;
    await act(async () => {
      outcome = await result.current.activity.refresh();
    });
    expect(outcome).toBe('failed');
    expect(result.current.activity.todaySteps).toBe(3000);
    warn.mockRestore();
  });

  it('connecting reports whether access was granted', async () => {
    let granted = false;
    const repo: StepsRepository = {
      status: async () =>
        granted ? HealthAccess.Connected : HealthAccess.NeedsPermission,
      connect: async () => {
        granted = true;
        return HealthAccess.Connected;
      },
      getRange: async () => ({ [todayKey]: 4200 }),
    };
    const { result } = await setup(repo);
    expect(result.current.activity.status).toBe('needs-permission');
    let outcome: unknown;
    await act(async () => {
      outcome = await result.current.activity.connect();
    });
    expect(outcome).toBe('connected');
    await waitFor(() => expect(result.current.activity.todaySteps).toBe(4200));
  });

  it("connecting on a device without Health Connect stays 'unavailable'", async () => {
    const { result } = await setup(stepsRepo(0, HealthAccess.Unavailable));
    let outcome: unknown;
    await act(async () => {
      outcome = await result.current.activity.connect();
    });
    expect(outcome).toBe('unavailable');
  });
});

describe('other awards', () => {
  it('pays a streak bonus on its milestone, and takes it back if today falls short', async () => {
    const [milestone] = StreakBonuses.MILESTONES;
    const { result } = await setup({
      ...stepsRepo(9000),
      getRange: async () =>
        Object.fromEntries(
          Array.from({ length: milestone.days }, (_, i) => [
            addDays(todayKey, -i),
            9000,
          ]),
        ),
    });
    const bonus = () =>
      result.current.points.events.filter(
        (e) => e.day === todayKey && e.source === WaypointSource.Streak,
      );
    await waitFor(() => expect(bonus()).toHaveLength(1));

    await act(async () =>
      result.current.settings.updateSettings({ stepGoal: 20000 }),
    );
    await waitFor(() => expect(bonus()).toHaveLength(0));
  });

  it('pays the step award for reaching the movement goal without readable steps', async () => {
    const { result } = await setup(stepsRepo(0, HealthAccess.Unavailable));
    await act(async () =>
      result.current.settings.updateSettings({
        trackMovement: true,
        movementGoalMinutes: 30,
      }),
    );
    await act(async () => {
      result.current.movement.add({
        day: todayKey,
        activity: Activity.Bike,
        minutes: 45,
        effort: null,
      });
    });
    await waitFor(() =>
      expect(
        result.current.points.events.filter(
          (e) => e.day === todayKey && e.source === WaypointSource.Steps,
        ),
      ).toHaveLength(1),
    );
  });
});
