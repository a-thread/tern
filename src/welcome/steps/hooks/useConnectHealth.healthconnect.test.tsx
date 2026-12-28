import React from 'react';
import { Platform } from 'react-native';
import { act, renderHook } from '@testing-library/react-native';

import { createMemoryBackend } from '@/BackendContext';
import { ActivityProvider } from '@/domain/activity/ActivityContext';
import { createHealthConnectStepsRepository } from '@/domain/activity/steps.healthconnect';
import { FoodProvider } from '@/domain/food/FoodContext';
import { createHealthAppRepository } from '@/domain/health/healthApp.health';
import { MovementProvider } from '@/domain/movement/MovementContext';
import { createHealthConnectWorkouts } from '@/domain/movement/movement.healthconnect';
import { initialSettings } from '@/domain/settings/models/appSettings';
import { SettingsProvider } from '@/domain/settings/SettingsContext';
import { SleepProvider } from '@/domain/sleep/SleepContext';
import { createHealthConnectSleep } from '@/domain/sleep/sleep.healthconnect';
import { UnwellDaysProvider } from '@/domain/unwell-days/UnwellDaysContext';
import { createMemoryUnwellDaysRepository } from '@/domain/unwell-days/unwellDays.repository';
import { WaypointsProvider } from '@/domain/waypoints/WaypointsContext';
import { useHealthDataActions } from '@/settings/health-data/hooks/useHealthDataActions';
import { HealthRowState } from '@/settings/health-data/models/healthRows';
import { ToastProvider } from '@shared/state/ToastContext';
import { useConnectHealth } from './useConnectHealth';

// The real Health Connect adapters over a fake of the library, to count the permission screens.
type Permission = { accessType: string; recordType: string };
let mockGranted: Permission[] = [];
let mockAllows: (recordType: string) => boolean = () => true;
const mockRequest = jest.fn(async (asked: Permission[]) => {
  mockGranted = [
    ...mockGranted,
    ...asked.filter((p) => mockAllows(p.recordType)),
  ];
  return mockGranted;
});
jest.mock('@/domain/health/healthEnabled', () => ({
  healthEnabled: () => true,
}));
jest.mock('@/domain/health/healthConnect', () => ({
  ...jest.requireActual('@/domain/health/healthConnect'),
  loadHealthConnect: () => ({
    SdkAvailabilityStatus: { SDK_AVAILABLE: 3 },
    getSdkStatus: async () => 3,
    initialize: async () => true,
    getGrantedPermissions: async () => mockGranted,
    requestPermission: mockRequest,
    aggregateGroupByPeriod: async () => [],
    readRecords: async () => ({ records: [] }),
  }),
}));

const os = Platform.OS;
beforeAll(() => {
  Platform.OS = 'android';
});
afterAll(() => {
  Platform.OS = os;
});
beforeEach(() => {
  mockGranted = [];
  mockAllows = () => true;
  mockRequest.mockClear();
});

async function render<T>(hook: () => T) {
  const backend = createMemoryBackend();
  // Off by default; workouts are only asked for when they count as movement.
  await backend.settings.save({
    ...initialSettings,
    trackMovement: true,
  });
  const healthApp = createHealthAppRepository();
  const steps = createHealthConnectStepsRepository()!;
  const workouts = createHealthConnectWorkouts();
  const sleep = createHealthConnectSleep();
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <ToastProvider>
      <SettingsProvider repo={backend.settings}>
        <WaypointsProvider repo={backend.waypoints}>
          <FoodProvider repo={backend.food}>
            <MovementProvider repo={backend.movement} workouts={workouts}>
              <UnwellDaysProvider repo={createMemoryUnwellDaysRepository()}>
                <ActivityProvider
                  steps={steps}
                  restDays={backend.restDays}
                  healthApp={healthApp}
                >
                  <SleepProvider repo={backend.sleep} reader={sleep}>
                    {children}
                  </SleepProvider>
                </ActivityProvider>
              </UnwellDaysProvider>
            </MovementProvider>
          </FoodProvider>
        </WaypointsProvider>
      </SettingsProvider>
    </ToastProvider>
  );
  const { result } = renderHook(hook, { wrapper });
  await act(async () => {});
  return result;
}

const read = (recordType: string) => ({ accessType: 'read', recordType });
const EVERYTHING = [
  'Steps',
  'ExerciseSession',
  'SleepSession',
  'ReadHealthDataHistory',
].map(read);

const useAllWaiting = () =>
  useHealthDataActions(
    HealthRowState.NeedsPermission,
    HealthRowState.NeedsPermission,
    HealthRowState.NeedsPermission,
  );

describe('connecting Health Connect', () => {
  it('asks for steps, workouts, sleep and history in one request', async () => {
    const hook = await render(useConnectHealth);
    await act(async () => hook.current.requestAccess());
    expect(mockRequest.mock.calls).toEqual([[EVERYTHING]]);
  });

  it('does the same from Health data', async () => {
    const hook = await render(useAllWaiting);
    await act(async () => hook.current.connectWaiting());
    expect(mockRequest.mock.calls).toEqual([[EVERYTHING]]);
  });

  it("doesn't ask again for what was just declined", async () => {
    mockAllows = (type) => type === 'Steps';
    const hook = await render(useConnectHealth);
    await act(async () => hook.current.requestAccess());
    expect(mockRequest).toHaveBeenCalledTimes(1);
  });
});
