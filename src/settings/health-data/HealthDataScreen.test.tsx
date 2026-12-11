import React from 'react';
import { Linking, Platform } from 'react-native';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { createMemoryBackend, type Backend } from '../../BackendContext';
import { ToastProvider } from '@shared/state/ToastContext';
import { addDays, dayKey } from '@shared/utils/date';
import { FoodProvider } from '../../domain/food/FoodContext';
import { WaypointsProvider } from '../../domain/waypoints/WaypointsContext';
import { ActivityProvider } from '../../domain/activity/ActivityContext';
import { MovementProvider } from '../../domain/movement/MovementContext';
import { StepsRepository } from '../../domain/activity/steps.repository';
import { HealthAccess } from '../../domain/health/models/healthAccess';
import {
  createMemoryHealthAppRepository,
  type HealthAppRepository,
} from '../../domain/health/healthApp.repository';
import { HealthAppState } from '../../domain/health/models/healthAppState';
import { SettingsProvider } from '../../domain/settings/SettingsContext';
import type { WorkoutsSource } from '../../domain/movement/movement.healthconnect';
import { createMemoryWorkoutsSource } from '../../domain/movement/movement.repository';
import { SleepProvider } from '../../domain/sleep/SleepContext';
import type { SleepReader } from '../../domain/sleep/sleepReader';
import { createMemorySleepReader } from '../../domain/sleep/sleep.health';
import { SleepStage } from '../../domain/sleep/models/sleepSample';
import HealthDataScreen from './HealthDataScreen';

const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ goBack: jest.fn(), navigate: mockNavigate }),
}));

const today = dayKey();
const metrics = {
  frame: { x: 0, y: 0, width: 360, height: 800 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

/** A step source that starts as `initial`, becomes `afterConnect` once connect() is called. */
function source(
  initial: HealthAccess,
  afterConnect: HealthAccess = initial,
  steps: Record<string, number> = { [addDays(today, -1)]: 35_000 },
) {
  let status = initial;
  const repo: StepsRepository & { fail: boolean } = {
    fail: false,
    status: async () => status,
    connect: async () => {
      status = afterConnect;
      return status;
    },
    getRange: async () => {
      if (repo.fail) throw new Error('unreachable');
      return status === HealthAccess.Connected ? steps : {};
    },
  };
  return repo;
}

async function open(
  steps: StepsRepository,
  {
    workouts,
    trackMovement = false,
    healthApp,
    healthData,
    sleepReader,
  }: {
    workouts?: WorkoutsSource;
    trackMovement?: boolean;
    healthApp?: HealthAppRepository;
    sleepReader?: SleepReader;
    healthData?: {
      readSteps: boolean;
      readWorkouts: boolean;
      readSleep: boolean;
    };
  } = {},
) {
  const backend: Backend = {
    ...createMemoryBackend(),
    steps,
    settings: {
      load: async () => ({ trackMovement, healthData }),
      save: async () => {},
      hasLoggedAnything: async () => true,
    },
  };
  const ui = render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ToastProvider>
        <SettingsProvider repo={backend.settings}>
          <WaypointsProvider repo={backend.waypoints}>
            <FoodProvider repo={backend.food}>
              <MovementProvider repo={backend.movement} workouts={workouts}>
                <ActivityProvider
                  steps={backend.steps}
                  restDays={backend.restDays}
                  healthApp={healthApp}
                >
                  <SleepProvider repo={backend.sleep} reader={sleepReader}>
                    <HealthDataScreen />
                  </SleepProvider>
                </ActivityProvider>
              </MovementProvider>
            </FoodProvider>
          </WaypointsProvider>
        </SettingsProvider>
      </ToastProvider>
    </SafeAreaProvider>,
  );
  await act(async () => {}); // let the first load settle
  return ui;
}

describe('Health data screen', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe.each([
    ['android', 'Health Connect'],
    ['ios', 'Apple Health'],
  ] as const)('on %s', (os, name) => {
    beforeEach(() => {
      jest.replaceProperty(Platform, 'OS', os);
    });

    it('offers one Connect button while steps need permission, and says it worked', async () => {
      const { findByText, getByLabelText, getByText } = await open(
        source(HealthAccess.NeedsPermission, HealthAccess.Connected),
      );
      getByText('Not connected');
      getByText("Tern can't read these yet");
      fireEvent.press(getByLabelText(`Connect ${name}`));
      await findByText(`${name} is connected.`);
      await findByText('5,000 a day over the past week');
    });

    it(`says so when ${name} is not available on the device, with nothing to tap`, async () => {
      const { findByText, queryByLabelText, queryByText } = await open(
        source(HealthAccess.Unavailable),
      );
      await findByText('Not available on this phone');
      expect(queryByLabelText(`Connect ${name}`)).toBeNull();
      expect(queryByText('Sync now')).toBeNull();
      expect(queryByText(/To disconnect/)).toBeNull();
    });
  });

  describe('Health Connect missing or out of date', () => {
    beforeEach(() => {
      jest.replaceProperty(Platform, 'OS', 'android');
    });

    it('offers to install it from the store', async () => {
      const app = createMemoryHealthAppRepository(HealthAppState.NotInstalled);
      const { getByText, getByLabelText, queryByText } = await open(
        source(HealthAccess.Unavailable),
        { healthApp: app },
      );
      getByText("Health Connect isn't installed");
      expect(queryByText('Steps')).toBeNull();
      await act(async () => {
        fireEvent.press(getByLabelText('Install Health Connect'));
      });
      expect(app.opened).toBe(1);
    });

    it('offers to update it when it is too old', async () => {
      const { getByText, getByLabelText } = await open(
        source(HealthAccess.Unavailable),
        {
          healthApp: createMemoryHealthAppRepository(
            HealthAppState.NeedsUpdate,
          ),
        },
      );
      getByText('Health Connect needs an update');
      getByLabelText('Update Health Connect');
    });
  });

  describe('once connected', () => {
    beforeEach(() => {
      jest.replaceProperty(Platform, 'OS', 'android');
    });

    it('shows what was read, has no Connect button, and Sync now confirms', async () => {
      const { findByText, getByText, queryByLabelText } = await open(
        source(HealthAccess.Connected),
      );
      getByText('5,000 a day over the past week');
      expect(queryByLabelText('Connect Health Connect')).toBeNull();
      getByText(/To disconnect/);
      fireEvent.press(getByText('Sync now'));
      await findByText('Synced.');
    });

    it('Sync now says so when reading fails', async () => {
      const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
      const repo = source(HealthAccess.Connected);
      const { findByText, getByText } = await open(repo);
      repo.fail = true;
      fireEvent.press(getByText('Sync now'));
      await findByText("Couldn't sync — please try again.");
      await waitFor(() => expect(warn).toHaveBeenCalled());
    });

    it('on iPhone, a week with nothing read says how to check access', async () => {
      jest.replaceProperty(Platform, 'OS', 'ios');
      const openSettings = jest
        .spyOn(Linking, 'openSettings')
        .mockResolvedValue(undefined);
      const { getByText } = await open(
        source(HealthAccess.Connected, HealthAccess.Connected, {}),
      );
      getByText(/None read in the past week. If Tern was refused/);
      fireEvent.press(getByText('Open Settings'));
      expect(openSettings).toHaveBeenCalled();
    });
  });

  it('on a phone with steps only from today, shows them rather than a refusal', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    const { getByText, queryByText } = await open(
      source(HealthAccess.Connected, HealthAccess.Connected, { [today]: 2300 }),
    );
    getByText('2,300 so far today');
    expect(queryByText('Open Settings')).toBeNull();
  });

  it('reads sleep from its own row once allowed, and counts the week’s nights', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    const yesterday = addDays(today, -1);
    const at = (day: string, h: number) => {
      const d = new Date(`${day}T00:00:00`);
      d.setHours(h);
      return d.toISOString();
    };
    const sleepReader = createMemorySleepReader([
      {
        start: at(addDays(yesterday, -1), 23),
        end: at(yesterday, 7),
        stage: SleepStage.Light,
        source: 'ring',
      },
    ]);
    const { getByText, findByText } = await open(
      source(HealthAccess.Connected),
      {
        sleepReader,
      },
    );
    getByText('Sleep');
    await act(async () => {
      fireEvent.press(getByText('Allow access'));
    });
    expect(sleepReader.asked).toBe(1);
    await findByText('1 night in the past week');
  });

  it('says how many samples were read when no night came out of them', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    const sleepReader = createMemorySleepReader([]);
    await sleepReader.connect();
    const { findByText } = await open(source(HealthAccess.Connected), {
      sleepReader,
    });
    await findByText('None in the past week (0 samples read)');
  });

  it('shows why sleep could not be read', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    const sleepReader = createMemorySleepReader([]);
    await sleepReader.connect();
    jest.spyOn(sleepReader, 'getRange').mockRejectedValue(new Error('denied'));
    const { findByText } = await open(source(HealthAccess.Connected), {
      sleepReader,
    });
    await findByText("Couldn't read sleep: denied");
  });

  it('Sync now says so when reading sleep fails', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const sleepReader = createMemorySleepReader([]);
    await sleepReader.connect();
    const { getByText, findByText } = await open(
      source(HealthAccess.Connected),
      {
        sleepReader,
      },
    );
    jest.spyOn(sleepReader, 'getRange').mockRejectedValue(new Error('busy'));
    fireEvent.press(getByText('Sync now'));
    await findByText("Couldn't sync — please try again.");
    expect(warn).toHaveBeenCalled();
  });

  describe('workouts', () => {
    const connected = () => source(HealthAccess.Connected);
    beforeEach(() => {
      jest.replaceProperty(Platform, 'OS', 'android');
    });

    it('asks for workouts from their own row while steps are already connected, with no Connect button', async () => {
      const workouts = createMemoryWorkoutsSource();
      const { getByText, findByText, queryByText, queryByLabelText } =
        await open(connected(), {
          workouts,
          trackMovement: true,
        });
      // Steps are read, so the card says so rather than "Not connected".
      expect(queryByText('Not connected')).toBeNull();
      getByText(/Last synced/);
      expect(queryByLabelText('Connect Health Connect')).toBeNull();
      await act(async () => {
        fireEvent.press(getByText('Allow access'));
      });
      expect(workouts.asked).toBe(1);
      await findByText('None in the past week');
    });

    it('after a refusal, sends people to Health Connect to turn Exercise on', async () => {
      const healthApp = createMemoryHealthAppRepository();
      const { getByText, findByText, queryByText } = await open(connected(), {
        workouts: createMemoryWorkoutsSource(false),
        trackMovement: true,
        healthApp,
      });
      await act(async () => {
        fireEvent.press(getByText('Allow access'));
      });
      await findByText(
        "Health Connect didn't allow workouts. Tap Open Health Connect to turn on Exercise for Tern.",
      );
      // Health Connect may not show its sheet again, so the row no longer offers to ask.
      expect(queryByText('Allow access')).toBeNull();
      await act(async () => {
        fireEvent.press(getByText('Open Health Connect'));
      });
      expect(healthApp.settingsOpened).toBe(1);
    });

    it('Connect asks only for the waiting type, not steps that are switched off', async () => {
      const steps = source(
        HealthAccess.NeedsPermission,
        HealthAccess.Connected,
      );
      const connectSteps = jest.spyOn(steps, 'connect');
      const workouts = createMemoryWorkoutsSource();
      const { getByLabelText, findByText } = await open(steps, {
        workouts,
        trackMovement: true,
        healthData: { readSteps: false, readWorkouts: true, readSleep: true },
      });
      fireEvent.press(getByLabelText('Connect Health Connect'));
      await findByText('Health Connect is connected.');
      expect(workouts.asked).toBe(1);
      expect(connectSteps).not.toHaveBeenCalled();
    });

    it('switching Workouts on asks again, even when access looked fine before', async () => {
      const workouts = createMemoryWorkoutsSource();
      await workouts.connect();
      const connect = jest.spyOn(workouts, 'connect');
      const { getByLabelText } = await open(connected(), {
        workouts,
        trackMovement: true,
        healthData: { readSteps: true, readWorkouts: false, readSleep: true },
      });
      await act(async () => {
        fireEvent.press(getByLabelText('Workouts'));
      });
      expect(connect).toHaveBeenCalled();
    });

    it('says nothing is read when every type is switched off', async () => {
      const { getByText, queryByText } = await open(connected(), {
        trackMovement: true,
        healthData: { readSteps: false, readWorkouts: false, readSleep: true },
      });
      getByText('Not reading anything');
      expect(queryByText(/Last synced/)).toBeNull();
    });

    it('Sync now judges only the switched-on types', async () => {
      const workouts = createMemoryWorkoutsSource();
      await workouts.connect();
      const { getByText, findByText } = await open(
        source(HealthAccess.NeedsPermission),
        {
          workouts,
          trackMovement: true,
          healthData: { readSteps: false, readWorkouts: true, readSleep: true },
        },
      );
      fireEvent.press(getByText('Sync now'));
      await findByText('Synced.');
    });

    it('Sync now says so when reading workouts fails', async () => {
      const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
      const workouts = createMemoryWorkoutsSource();
      await workouts.connect();
      const { getByText, findByText } = await open(connected(), {
        workouts,
        trackMovement: true,
      });
      jest.spyOn(workouts, 'getRange').mockRejectedValue(new Error('busy'));
      fireEvent.press(getByText('Sync now'));
      await findByText("Couldn't sync — please try again.");
      expect(warn).toHaveBeenCalled();
    });

    it('switching Workouts on during Sync now still asks once the sync is done', async () => {
      let finishSync: () => void = () => {};
      const steps = source(HealthAccess.Connected);
      const workouts = createMemoryWorkoutsSource();
      const connect = jest.spyOn(workouts, 'connect');
      const { getByText, getByLabelText } = await open(steps, {
        workouts,
        trackMovement: true,
        healthData: { readSteps: true, readWorkouts: false, readSleep: true },
      });
      jest.spyOn(steps, 'getRange').mockImplementation(
        () =>
          new Promise((resolve) => {
            finishSync = () => resolve({});
          }),
      );
      await act(async () => {
        fireEvent.press(getByText('Sync now'));
      });
      await act(async () => {
        fireEvent.press(getByLabelText('Workouts'));
      });
      expect(connect).not.toHaveBeenCalled();
      await act(async () => finishSync());
      expect(connect).toHaveBeenCalledTimes(1);
    });

    describe('a switch flipped during Sync now', () => {
      async function syncing() {
        let finishSync: () => void = () => {};
        const steps = source(HealthAccess.Connected);
        const workouts = createMemoryWorkoutsSource(false);
        const connect = jest.spyOn(workouts, 'connect');
        const ui = await open(steps, {
          workouts,
          trackMovement: true,
          healthData: { readSteps: true, readWorkouts: false, readSleep: true },
        });
        jest.spyOn(steps, 'getRange').mockImplementation(
          () =>
            new Promise((resolve) => {
              finishSync = () => resolve({});
            }),
        );
        await act(async () => {
          fireEvent.press(ui.getByText('Sync now'));
        });
        const flip = () =>
          act(async () => {
            fireEvent.press(ui.getByLabelText('Workouts'));
          });
        return { connect, flip, finish: () => act(async () => finishSync()) };
      }

      it('asks once, however many times it was switched on', async () => {
        const { connect, flip, finish } = await syncing();
        await flip(); // on
        await flip(); // off
        await flip(); // on
        await finish();
        expect(connect).toHaveBeenCalledTimes(1);
      });

      it('doesn’t ask once it has been switched back off', async () => {
        const { connect, flip, finish } = await syncing();
        await flip(); // on
        await flip(); // off
        await finish();
        expect(connect).not.toHaveBeenCalled();
      });
    });

    it('says so when asking throws, instead of failing silently', async () => {
      const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
      const workouts = createMemoryWorkoutsSource();
      jest.spyOn(workouts, 'connect').mockRejectedValue(new Error('native'));
      const { getByText, findByText } = await open(connected(), {
        workouts,
        trackMovement: true,
      });
      fireEvent.press(getByText('Allow access'));
      await findByText("Couldn't connect Health Connect — please try again.");
      expect(warn).toHaveBeenCalled();
    });

    it('a double tap on Allow access sends one request', async () => {
      const workouts = createMemoryWorkoutsSource();
      const connect = jest.spyOn(workouts, 'connect');
      const { getByText } = await open(connected(), {
        workouts,
        trackMovement: true,
      });
      await act(async () => {
        fireEvent.press(getByText('Allow access'));
        fireEvent.press(getByText('Allow access'));
      });
      expect(connect).toHaveBeenCalledTimes(1);
    });

    it('Sync now says not connected while Workouts still waits for permission', async () => {
      const { getByText, findByText } = await open(connected(), {
        workouts: createMemoryWorkoutsSource(false),
        trackMovement: true,
      });
      fireEvent.press(getByText('Sync now'));
      await findByText(
        "Synced. Some data isn't allowed yet: tap Allow access under it.",
      );
    });

    it('points to movement settings while movement is off, without asking', async () => {
      const workouts = createMemoryWorkoutsSource();
      const { getByText } = await open(connected(), { workouts });
      getByText('Count as movement once movement is on');
      fireEvent.press(getByText('Turn on movement'));
      expect(mockNavigate).toHaveBeenCalledWith('ActivitySettings');
      expect(workouts.asked).toBe(0);
    });
  });
});
