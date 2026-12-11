import { Platform } from 'react-native';

import { createHealthAppRepository } from './healthApp.health';
import { HealthAppState } from './models/healthAppState';

const mockSdkStatus = jest.fn();
jest.mock('react-native-health-connect', () => ({
  getSdkStatus: () => mockSdkStatus(),
  SdkAvailabilityStatus: {
    SDK_UNAVAILABLE: 1,
    SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED: 2,
    SDK_AVAILABLE: 3,
  },
}));

describe('Health Connect availability', () => {
  const env = process.env.EXPO_PUBLIC_HEALTH;
  beforeEach(() => {
    process.env.EXPO_PUBLIC_HEALTH = '1';
    jest.replaceProperty(Platform, 'OS', 'android');
  });
  afterEach(() => {
    process.env.EXPO_PUBLIC_HEALTH = env;
    jest.restoreAllMocks();
  });

  const stateOn = (version: number, sdk: number) => {
    jest.spyOn(Platform, 'Version', 'get').mockReturnValue(version);
    mockSdkStatus.mockResolvedValue(sdk);
    return createHealthAppRepository().state();
  };

  it('is ready when the SDK is there, and needs an update when it is too old', async () => {
    expect(await stateOn(33, 3)).toBe(HealthAppState.Ready);
    expect(await stateOn(33, 2)).toBe(HealthAppState.NeedsUpdate);
  });

  it('offers to install it only on Android 9 to 13', async () => {
    expect(await stateOn(28, 1)).toBe(HealthAppState.NotInstalled);
    expect(await stateOn(33, 1)).toBe(HealthAppState.NotInstalled);
  });

  it('is unavailable where it can’t be installed: Android 8, or built in from 14', async () => {
    expect(await stateOn(27, 1)).toBe(HealthAppState.Unavailable);
    expect(await stateOn(34, 1)).toBe(HealthAppState.Unavailable);
  });
});
