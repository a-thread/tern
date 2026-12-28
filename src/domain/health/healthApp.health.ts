import { Linking, Platform } from 'react-native';

import { healthEnabled } from './healthEnabled';
import { HealthKitTypes, loadHealthKit } from './healthkit';
import { askToReadAll, loadHealthConnect } from './healthConnect';
import {
  createMemoryHealthAppRepository,
  type HealthAppRepository,
} from './healthApp.repository';
import { HealthAccess } from './models/healthAccess';
import { HealthAppState } from './models/healthAppState';
import { grantsOf, HealthType } from './models/healthType';

class HealthStores {
  // Google's documented link: the Play Store page, opening Health Connect's onboarding once installed.
  static readonly HEALTH_CONNECT_STORE =
    'market://details?id=com.google.android.apps.healthdata&url=healthconnect%3A%2F%2Fonboarding';
  static readonly HEALTH_CONNECT_WEB =
    'https://play.google.com/store/apps/details?id=com.google.android.apps.healthdata';
  // Health Connect runs from Android 9; from Android 14 it's part of the system. Outside 9 to 13 a
  // missing one can't be installed.
  static readonly INSTALLABLE_FROM_SDK = 28;
  static readonly BUILT_IN_FROM_SDK = 34;
  static readonly KIT_TYPE = {
    [HealthType.Steps]: HealthKitTypes.STEPS,
    [HealthType.Workouts]: HealthKitTypes.WORKOUTS,
    [HealthType.Sleep]: HealthKitTypes.SLEEP,
  };
  static readonly CONNECT_RECORD = {
    [HealthType.Steps]: 'Steps',
    [HealthType.Workouts]: 'ExerciseSession',
    [HealthType.Sleep]: 'SleepSession',
  };
}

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
    askToRead: async (types) => {
      try {
        if (!health || !(await health.isAvailable()))
          return grantsOf(types, () => HealthAccess.Unavailable);
        await health.requestAuthorization(
          types.map((t) => HealthStores.KIT_TYPE[t]),
        );
        const unasked = await Promise.all(
          types.map((t) =>
            health.needsAuthorization([HealthStores.KIT_TYPE[t]]),
          ),
        );
        return grantsOf(types, (_, i) =>
          unasked[i] ? HealthAccess.NeedsPermission : HealthAccess.Connected,
        );
      } catch (e) {
        console.warn('Apple Health permission request failed', e);
        return grantsOf(types, () => HealthAccess.NeedsPermission);
      }
    },
    // Tern's page in Settings; Health's own permissions sit under Health > Data Access & Devices.
    openSettings: async () => {
      await Linking.openSettings();
    },
  };
}

function healthConnectApp(): HealthAppRepository {
  const hc = loadHealthConnect();
  if (!hc) return createMemoryHealthAppRepository(HealthAppState.Unavailable);

  return {
    state: async () => {
      try {
        const sdk = await hc.getSdkStatus();
        const s = hc.SdkAvailabilityStatus;
        if (sdk === s.SDK_AVAILABLE) return HealthAppState.Ready;
        if (sdk === s.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED)
          return HealthAppState.NeedsUpdate;
        const sdkVersion = Number(Platform.Version);
        return sdkVersion >= HealthStores.INSTALLABLE_FROM_SDK &&
          sdkVersion < HealthStores.BUILT_IN_FROM_SDK
          ? HealthAppState.NotInstalled
          : HealthAppState.Unavailable;
      } catch {
        return HealthAppState.Unavailable;
      }
    },
    openStore: async () => {
      try {
        await Linking.openURL(HealthStores.HEALTH_CONNECT_STORE);
      } catch {
        await Linking.openURL(HealthStores.HEALTH_CONNECT_WEB);
      }
    },
    askToRead: async (types) => {
      const access = await askToReadAll(
        hc,
        types.map((t) => HealthStores.CONNECT_RECORD[t]),
      );
      return grantsOf(types, (_, i) => access[i]);
    },
    // After two refusals Health Connect stops showing its sheet; only its own settings can grant then.
    openSettings: async () => {
      hc.openHealthConnectSettings();
    },
  };
}
