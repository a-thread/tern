import { Linking, Platform } from 'react-native';

import { healthEnabled } from './healthEnabled';
import { loadHealthKit } from './healthkit';
import {
  createMemoryHealthAppRepository,
  type HealthAppRepository,
} from './healthApp.repository';
import { HealthAppState } from './models/healthAppState';

// Google's documented link: the Play Store page, opening Health Connect's onboarding once installed.
const HEALTH_CONNECT_STORE =
  'market://details?id=com.google.android.apps.healthdata&url=healthconnect%3A%2F%2Fonboarding';
const HEALTH_CONNECT_WEB =
  'https://play.google.com/store/apps/details?id=com.google.android.apps.healthdata';
// Health Connect runs from Android 9; from Android 14 it's part of the system. Outside 9 to 13 a
// missing one can't be installed.
const INSTALLABLE_FROM_SDK = 28;
const BUILT_IN_FROM_SDK = 34;

/** Apple Health on iPhone, Health Connect on Android; unavailable with the flag off or no package. */
export function createHealthAppRepository(): HealthAppRepository {
  if (!healthEnabled())
    return createMemoryHealthAppRepository(HealthAppState.Unavailable);
  return Platform.OS === 'ios' ? healthKitApp() : healthConnectApp();
}

function healthKitApp(): HealthAppRepository {
  const health = loadHealthKit();
  return {
    state: async () => {
      try {
        return health && (await health.isAvailable())
          ? HealthAppState.Ready
          : HealthAppState.Unavailable;
      } catch {
        return HealthAppState.Unavailable;
      }
    },
    openStore: async () => {},
  };
}

function healthConnectApp(): HealthAppRepository {
  let hc: any;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    hc = require('react-native-health-connect');
  } catch {
    return createMemoryHealthAppRepository(HealthAppState.Unavailable);
  }
  if (typeof hc?.getSdkStatus !== 'function')
    return createMemoryHealthAppRepository(HealthAppState.Unavailable);

  return {
    state: async () => {
      try {
        const sdk = await hc.getSdkStatus();
        const s = hc.SdkAvailabilityStatus;
        if (sdk === s.SDK_AVAILABLE) return HealthAppState.Ready;
        if (sdk === s.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED)
          return HealthAppState.NeedsUpdate;
        const sdkVersion = Number(Platform.Version);
        return sdkVersion >= INSTALLABLE_FROM_SDK &&
          sdkVersion < BUILT_IN_FROM_SDK
          ? HealthAppState.NotInstalled
          : HealthAppState.Unavailable;
      } catch {
        return HealthAppState.Unavailable;
      }
    },
    openStore: async () => {
      try {
        await Linking.openURL(HEALTH_CONNECT_STORE);
      } catch {
        await Linking.openURL(HEALTH_CONNECT_WEB);
      }
    },
  };
}
