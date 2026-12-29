import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react-native';

import { createMemoryBackend } from '../../BackendContext';
import { SettingsProvider, useSettings } from './SettingsContext';
import {
  type AppSettings,
  changesAnything,
  initialSettings,
  phoneSettings,
} from './models/appSettings';
import {
  createMemorySettingsRepository,
  type SettingsRepository,
} from './settings.repository';
import { Onboarding } from './models/onboarding';
import { TrendRange } from '@shared/models/trendRange';

/** Settings as loaded over `defaults`, from `saved` (null: never saved). */
async function loadWith(
  defaults: AppSettings,
  saved: Partial<AppSettings> | null,
) {
  const repo = createMemorySettingsRepository();
  if (saved) await repo.save(saved as AppSettings);
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <SettingsProvider repo={repo} defaults={defaults}>
      {children}
    </SettingsProvider>
  );
  const { result } = renderHook(() => useSettings(), { wrapper });
  await waitFor(() => expect(result.current.ready).toBe(true));
  return result.current.settings;
}

describe('the period picked on Trends', () => {
  it('is kept', async () => {
    const s = await loadWith(initialSettings, {
      trendRange: TrendRange.SixMonths,
    });
    expect(s.trendRange).toBe(TrendRange.SixMonths);
  });

  it('is a month when what’s saved isn’t a period', async () => {
    const s = await loadWith(initialSettings, {
      trendRange: 'year' as TrendRange,
    });
    expect(s.trendRange).toBe(TrendRange.Month);
  });
});

describe('a missing name', () => {
  const nameWith = async (ownedByAccount: boolean) => {
    const repo = createMemorySettingsRepository();
    await repo.save({ ...initialSettings, firstName: '' });
    const { result } = renderHook(() => useSettings(), {
      wrapper: ({ children }: { children: React.ReactNode }) => (
        <SettingsProvider
          repo={repo}
          ownedByAccount={ownedByAccount}
          signedUpName='Maya'
        >
          {children}
        </SettingsProvider>
      ),
    });
    await waitFor(() => expect(result.current.ready).toBe(true));
    return (await repo.load())?.firstName;
  };

  it("is filled in from sign-up on an account's settings", async () => {
    expect(await nameWith(true)).toBe('Maya');
  });

  it("is left alone on the phone's own, which someone else may use", async () => {
    expect(await nameWith(false)).toBe('');
  });
});

describe('defaults on the phone, with no account', () => {
  it('start with movement (60 minutes), macros, water and mood on, and calories and weight off', async () => {
    const s = await loadWith(phoneSettings, null);
    expect(s).toMatchObject({
      trackMovement: true,
      movementGoalMinutes: 60,
      trackMacros: true,
      trackCalories: false,
      trackWeight: false,
      trackWater: true,
      trackMood: true,
    });
  });

  it('give way to anything already chosen', async () => {
    const s = await loadWith(phoneSettings, {
      trackWeight: true,
      trackCalories: true,
      trackWater: false,
      trackMood: false,
      trackMovement: false,
      movementGoalMinutes: 30,
    });
    expect(s).toMatchObject({
      trackWeight: true,
      trackCalories: true,
      trackWater: false,
      trackMood: false,
      trackMovement: false,
      movementGoalMinutes: 30,
    });
  });

  it('leave an account on the usual defaults', async () => {
    const s = await loadWith(initialSettings, null);
    expect(s).toMatchObject({
      trackMovement: false,
      movementGoalMinutes: 30,
      trackCalories: true,
      trackWeight: true,
      trackWater: false,
      trackMood: false,
    });
  });
});

async function setup() {
  const backend = createMemoryBackend();
  const save = jest.spyOn(backend.settings, 'save');
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <SettingsProvider repo={backend.settings}>{children}</SettingsProvider>
  );
  const hook = renderHook(() => useSettings(), { wrapper });
  await waitFor(() => expect(hook.result.current.ready).toBe(true));
  save.mockClear(); // ignore anything saved while loading
  let renders = 0;
  return {
    ...hook,
    save,
    backend,
    countRenders: () => renders,
    bump: () => renders++,
  };
}

describe('updateSettings', () => {
  it('saves and applies a real change', async () => {
    const { result, save } = await setup();
    act(() => result.current.updateSettings({ stepGoal: 9000 }));
    expect(result.current.settings.stepGoal).toBe(9000);
    expect(save).toHaveBeenCalledTimes(1);
  });

  it('does nothing when the patch changes nothing', async () => {
    const { result, save } = await setup();
    const before = result.current.settings;
    act(() => result.current.updateSettings({ stepGoal: before.stepGoal }));
    act(() => result.current.updateSettings({ units: before.units }));
    expect(save).not.toHaveBeenCalled();
    expect(result.current.settings).toBe(before); // same object: nothing re-rendered
  });

  it('compares nested values by content, so an identical object is not a change', async () => {
    const { result, save } = await setup();
    const before = result.current.settings;
    act(() =>
      result.current.updateSettings({
        macroTargets: { ...before.macroTargets },
        reminders: {
          ...before.reminders,
          mealLog: { ...before.reminders.mealLog },
        },
      }),
    );
    expect(save).not.toHaveBeenCalled();
    expect(result.current.settings).toBe(before);
  });

  it('still saves when only one nested value differs', async () => {
    const { result, save } = await setup();
    const { macroTargets } = result.current.settings;
    act(() =>
      result.current.updateSettings({
        macroTargets: { ...macroTargets, protein: macroTargets.protein + 1 },
      }),
    );
    expect(save).toHaveBeenCalledTimes(1);
  });

  it('saves once per real change when the same value is sent repeatedly', async () => {
    const { result, save } = await setup();
    act(() => {
      for (let i = 0; i < 20; i++)
        result.current.updateSettings({ calorieTarget: 2300 });
    });
    expect(save).toHaveBeenCalledTimes(1);
  });
});

describe('changesAnything', () => {
  it('is false for an empty patch', async () => {
    const { result } = await setup();
    expect(changesAnything(result.current.settings, {})).toBe(false);
  });
});

describe('defaults and older saves', () => {
  it('starts a new account at 4,800 steps, 2,100 calories and no goal weight', async () => {
    const { result } = await setup();
    expect(result.current.settings.stepGoal).toBe(4800);
    expect(result.current.settings.calorieTarget).toBe(2100);
    expect(result.current.settings.weightGoalLb).toBeNull();
    expect(result.current.settings.trackWeight).toBe(true);
  });

  it('weighs in weekly and tracks no medication until told otherwise', async () => {
    const { result } = await setup();
    expect(result.current.settings.weighInFrequency).toBe('weekly');
    expect(result.current.settings.medications).toEqual([]);
  });

  it('keeps what an existing account already saved, whatever the new defaults are', async () => {
    const backend = createMemoryBackend();
    await backend.settings.save({
      stepGoal: 9000,
      weightGoalLb: 163,
      weighInFrequency: 'daily',
    } as never);
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <SettingsProvider repo={backend.settings}>{children}</SettingsProvider>
    );
    const { result } = renderHook(() => useSettings(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(result.current.settings.stepGoal).toBe(9000);
    expect(result.current.settings.weightGoalLb).toBe(163);
    expect(result.current.settings.weighInFrequency).toBe('daily');
  });

  it('carries over a weigh-in reminder saved under the old weeklyWeighIn key', async () => {
    const backend = createMemoryBackend();
    await backend.settings.save({
      reminders: { weeklyWeighIn: { on: false, weekday: 4, at: 420 } },
      medications: [
        { id: 'm1', name: ' Iron ', at: 600, remind: true },
        { name: 'broken' },
      ],
    } as never);
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <SettingsProvider repo={backend.settings}>{children}</SettingsProvider>
    );
    const { result } = renderHook(() => useSettings(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(result.current.settings.reminders.weighIn).toEqual({
      on: false,
      weekday: 4,
      at: 420,
    });
    expect(result.current.settings.medications).toEqual([
      {
        id: 'm1',
        name: 'Iron',
        at: 600,
        frequency: 'daily',
        weekday: 1,
        remind: true,
      },
    ]);
  });
});

describe('mood settings', () => {
  it('is off by default', async () => {
    const { result } = await setup();
    expect(result.current.settings.trackMood).toBe(false);
  });

  it('keeps a saved choice', async () => {
    const backend = createMemoryBackend();
    await backend.settings.save({ trackMood: true } as never);
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <SettingsProvider repo={backend.settings}>{children}</SettingsProvider>
    );
    const { result } = renderHook(() => useSettings(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(result.current.settings.trackMood).toBe(true);
  });
});

describe('water settings', () => {
  it('is off by default, with a 64 oz goal', async () => {
    const { result } = await setup();
    expect(result.current.settings.trackWater).toBe(false);
    expect(result.current.settings.waterGoalOz).toBe(64);
  });

  it('keeps a saved goal but pulls a silly one back into range', async () => {
    const backend = createMemoryBackend();
    await backend.settings.save({
      trackWater: true,
      waterGoalOz: 9999,
    } as never);
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <SettingsProvider repo={backend.settings}>{children}</SettingsProvider>
    );
    const { result } = renderHook(() => useSettings(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(result.current.settings.trackWater).toBe(true);
    expect(result.current.settings.waterGoalOz).toBe(200);
  });
});

describe('fiber settings', () => {
  it('is on by default, with its minimum following the calorie target', async () => {
    const { result } = await setup();
    expect(result.current.settings.trackFiber).toBe(true);
    expect(result.current.settings.fiberMinimum).toBeNull();
  });

  it('keeps a saved minimum but pulls a silly one back into range', async () => {
    const backend = createMemoryBackend();
    await backend.settings.save({
      trackFiber: true,
      fiberMinimum: 500,
    } as never);
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <SettingsProvider repo={backend.settings}>{children}</SettingsProvider>
    );
    const { result } = renderHook(() => useSettings(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(result.current.settings.fiberMinimum).toBe(70);
  });
});

describe('loading macro tracking', () => {
  async function load(saved: Record<string, unknown>) {
    const repo = {
      ...createMemorySettingsRepository(),
      load: async () => saved,
    };
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <SettingsProvider repo={repo}>{children}</SettingsProvider>
    );
    const hook = renderHook(() => useSettings(), { wrapper });
    await waitFor(() => expect(hook.result.current.ready).toBe(true));
    return hook.result.current.settings;
  }

  it('follows the old combined switch when macros were never set on their own', async () => {
    expect((await load({ trackCalories: false })).trackMacros).toBe(false);
    expect((await load({ trackCalories: true })).trackMacros).toBe(true);
    expect((await load({})).trackMacros).toBe(true);
  });

  it('keeps its own value once saved', async () => {
    const s = await load({ trackCalories: false, trackMacros: true });
    expect(s.trackCalories).toBe(false);
    expect(s.trackMacros).toBe(true);
  });
});

describe('onboarding on load', () => {
  async function onboardingFrom(repo: SettingsRepository) {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <SettingsProvider repo={repo}>{children}</SettingsProvider>
    );
    const { result } = renderHook(() => useSettings(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    return result.current.settings.onboarding;
  }

  it('starts a new install, with nothing saved or logged, at the beginning', async () => {
    expect(await onboardingFrom(createMemorySettingsRepository())).toEqual(
      Onboarding.NEW,
    );
  });

  it('skips it for someone who has logged things but never changed a setting', async () => {
    expect(await onboardingFrom(createMemorySettingsRepository(true))).toEqual(
      Onboarding.DONE,
    );
  });

  it('skips it when it cannot tell whether anything was logged', async () => {
    const repo: SettingsRepository = {
      ...createMemorySettingsRepository(),
      hasLoggedAnything: async () => {
        throw new Error('offline');
      },
    };
    expect(await onboardingFrom(repo)).toEqual(Onboarding.DONE);
  });

  it('skips it when the settings could not be loaded', async () => {
    const repo: SettingsRepository = {
      ...createMemorySettingsRepository(),
      load: async () => {
        throw new Error('offline');
      },
    };
    expect(await onboardingFrom(repo)).toEqual(Onboarding.DONE);
  });
});

describe('after a failed load', () => {
  async function setupUnreadable() {
    const repo = createMemorySettingsRepository();
    await repo.save({
      ...initialSettings,
      firstName: 'Sam',
      weightGoalLb: 150,
    });
    const read = repo.load;
    repo.load = jest.fn(() => Promise.reject(new Error('unreadable')));
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    const save = jest.spyOn(repo, 'save');
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <SettingsProvider repo={repo}>{children}</SettingsProvider>
    );
    const { result } = renderHook(() => useSettings(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    return { result, repo, read, save };
  }

  afterEach(() => jest.restoreAllMocks());

  it("doesn't save defaults over the settings it couldn't read", async () => {
    const { result, read, save } = await setupUnreadable();

    act(() => result.current.updateSettings({ trackWater: true }));

    expect(save).not.toHaveBeenCalled();
    expect(result.current.settings.trackWater).toBe(false);
    expect(await read()).toMatchObject({
      firstName: 'Sam',
      weightGoalLb: 150,
    });
  });

  it('saves again once a later load succeeds', async () => {
    const { result, repo, read, save } = await setupUnreadable();
    repo.load = read;
    await act(async () => result.current.reload());

    act(() => result.current.updateSettings({ trackWater: true }));

    expect(save).toHaveBeenLastCalledWith(
      expect.objectContaining({ firstName: 'Sam', trackWater: true }),
    );
  });

  it("doesn't save when what it read couldn't be applied", async () => {
    const { result, repo, save } = await setupUnreadable();
    repo.load = async () => ({
      get firstName(): string {
        throw new Error('damaged');
      },
    });
    await act(async () => result.current.reload());

    act(() => result.current.updateSettings({ trackWater: true }));

    expect(save).not.toHaveBeenCalled();
  });

  it('keeps unfinished setup unfinished when a later reload fails', async () => {
    const repo = createMemorySettingsRepository();
    await repo.save({ ...initialSettings, onboarding: Onboarding.NEW });
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <SettingsProvider repo={repo}>{children}</SettingsProvider>
    );
    const { result } = renderHook(() => useSettings(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    repo.load = () => Promise.reject(new Error('unreadable'));

    await act(async () => result.current.reload());

    expect(result.current.settings.onboarding).toEqual(Onboarding.NEW);
  });
});
