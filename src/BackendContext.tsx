import React, { useMemo, useState } from 'react';
import { createRequiredContext } from '@shared/state/createRequiredContext';
import { supabase } from '@shared/backend/supabase';
import {
  createMemoryFoodRepository,
  type FoodRepository,
} from './domain/food/food.repository';
import {
  createMemoryWeightRepository,
  type WeightRepository,
} from './domain/weight/weight.repository';
import {
  createMemorySettingsRepository,
  type SettingsRepository,
} from './domain/settings/settings.repository';
import {
  createMemoryWaypointsRepository,
  type WaypointsRepository,
} from './domain/waypoints/waypoints.repository';
import {
  createMemoryStepsRepository,
  createUnavailableStepsRepository,
  type StepsRepository,
} from './domain/activity/steps.repository';
import { createHealthStepsRepository } from './domain/activity/steps.health';
import {
  createMemoryHealthAppRepository,
  type HealthAppRepository,
} from './domain/health/healthApp.repository';
import { createHealthAppRepository } from './domain/health/healthApp.health';
import {
  withPastDayCache,
  withPastDayCacheList,
} from './domain/health/utils/pastDayCache';
import { sampleStepDays, sampleSteps } from './domain/activity/sampleSteps';
import {
  createMemoryRestDaysRepository,
  type RestDaysRepository,
} from './domain/activity/restDays.repository';
import {
  createMemorySavedMealsRepository,
  type SavedMealsRepository,
} from './domain/saved-meals/savedMeals.repository';
import {
  createMemoryMedicationRepository,
  type MedicationRepository,
} from './domain/medication/medication.repository';
import {
  createMemoryWaterRepository,
  type WaterRepository,
} from './domain/water/water.repository';
import {
  createMemoryMoodRepository,
  type MoodRepository,
} from './domain/mood/mood.repository';
import {
  createMemoryDigestionRepository,
  type DigestionRepository,
} from './domain/digestion/digestion.repository';
import {
  createMemorySleepRepository,
  type SleepRepository,
} from './domain/sleep/sleep.repository';
import { createLocalSleepRepository } from './domain/sleep/sleep.repository.local';
import { createHealthSleep } from './domain/sleep/sleep.health';
import type { SleepReader } from './domain/sleep/sleepReader';
import { sampleDay } from './domain/sleep/models/sleepWindow';
import {
  createMemoryMealCheckInsRepository,
  type MealCheckInsRepository,
} from './domain/meal-check-ins/mealCheckIns.repository';
import {
  createMemoryCommonFoodsRepository,
  type CommonFoodsRepository,
} from './domain/common-foods/commonFoods.repository';
import { createBundledCommonFoodsRepository } from './domain/common-foods/commonFoods.repository.bundled';
import { createSupabaseCommonFoodsRepository } from './domain/common-foods/commonFoods.repository.supabase';
import {
  createMemoryMovementRepository,
  type MovementRepository,
} from './domain/movement/movement.repository';
import {
  createMemoryUnwellDaysRepository,
  type UnwellDaysRepository,
} from './domain/unwell-days/unwellDays.repository';
import { createLocalUnwellDaysRepository } from './domain/unwell-days/unwellDays.repository.local';
import {
  createMemoryDayNotesRepository,
  type DayNotesRepository,
} from './domain/day-notes/dayNotes.repository';
import { createLocalDayNotesRepository } from './domain/day-notes/dayNotes.repository.local';
import {
  createMemoryBarcodeFoodsRepository,
  type BarcodeFoodsRepository,
} from './domain/barcode-foods/barcodeFoods.repository';
import { createLocalBarcodeFoodsRepository } from './domain/barcode-foods/barcodeFoods.repository.local';
import type { WorkoutsSource } from './domain/movement/movement.healthconnect';
import { createHealthWorkouts } from './domain/movement/movement.health';
import type { DataRepository } from './domain/settings/dataRepository';
import { createSupabaseDataRepository } from './domain/settings/dataRepository.supabase';
import type { LocalDb } from '@shared/backend/localDb';
import {
  type AppSettings,
  phoneSettings,
} from './domain/settings/models/appSettings';
import { createLocalFoodRepository } from './domain/food/food.repository.local';
import { createLocalWeightRepository } from './domain/weight/weight.repository.local';
import { createLocalSettingsRepository } from './domain/settings/settings.repository.local';
import { isInUse, loadOnboarding } from './domain/settings/models/onboarding';
import { createLocalWaypointsRepository } from './domain/waypoints/waypoints.repository.local';
import { createLocalRestDaysRepository } from './domain/activity/restDays.repository.local';
import { createLocalSavedMealsRepository } from './domain/saved-meals/savedMeals.repository.local';
import { createLocalMedicationRepository } from './domain/medication/medication.repository.local';
import { createLocalWaterRepository } from './domain/water/water.repository.local';
import { createLocalMoodRepository } from './domain/mood/mood.repository.local';
import { createLocalDigestionRepository } from './domain/digestion/digestion.repository.local';
import { createLocalMealCheckInsRepository } from './domain/meal-check-ins/mealCheckIns.repository.local';
import { createLocalMovementRepository } from './domain/movement/movement.repository.local';
import { createLocalDataRepository } from './domain/settings/dataRepository.local';
import {
  createMemorySubscriptionRepository,
  createUnavailableSubscriptionRepository,
  type SubscriptionRepository,
} from './domain/subscription/subscription.repository';
import { createStoreRepositories } from './domain/subscription/subscription.revenuecat';
import {
  createMemoryTipJarRepository,
  createUnavailableTipJarRepository,
  type TipJarRepository,
} from './domain/tip-jar/tipJar.repository';
import { devSupporter } from './domain/subscription/devSupporter';
import { createSupabasePlusSync } from './domain/subscription/entitlement.supabase';
import {
  createMemoryTernaryRepository,
  type TernaryRepository,
} from './domain/ternary/ternary.repository';
import { withSampleFriends } from './domain/ternary/ternary.repository.sampleFriends';
import { sampleFriends } from './domain/ternary/sampleFriends';
import { createSupabaseTernaryRepository } from './domain/ternary/ternary.repository.supabase';
import type { ConsentRepository } from './domain/consent/consent.repository';
import { createSupabaseConsentRepository } from './domain/consent/consent.repository.supabase';
import type { SyncHandle } from './domain/sync/SyncContext';
import {
  createSyncEngine,
  type SyncEngine,
} from '@shared/backend/sync/syncEngine';
import type { SyncServer } from '@shared/backend/sync/syncServer';
import { createSupabaseSyncServer } from '@shared/backend/sync/syncServer.supabase';
import { watchWrites } from '@shared/backend/sync/watchWrites';

/** Every repository the app persists through. Contexts read these; they never touch Supabase directly. */
export type Backend = {
  food: FoodRepository;
  weight: WeightRepository;
  settings: SettingsRepository;
  waypoints: WaypointsRepository;
  steps: StepsRepository;
  restDays: RestDaysRepository;
  savedMeals: SavedMealsRepository;
  medication: MedicationRepository;
  water: WaterRepository;
  mood: MoodRepository;
  digestion: DigestionRepository;
  sleep: SleepRepository;
  /** Nights from the phone's health app; null where it can't be read. */
  sleepReader: SleepReader | null;
  mealCheckIns: MealCheckInsRepository;
  movement: MovementRepository;
  dayNotes: DayNotesRepository;
  unwellDays: UnwellDaysRepository;
  barcodeFoods: BarcodeFoodsRepository;
  workouts: WorkoutsSource | null;
  /** Whether the phone's health app is there, and the way to install or update it. */
  healthApp: HealthAppRepository;
  commonFoods: CommonFoodsRepository;
  /** Account only: syncs the server's Plus record before writing. */
  syncPlus?: () => Promise<boolean>;
  /** Account only: consent to keep health data on the server, asked before anything syncs. */
  consent?: ConsentRepository;
  /** What never-saved settings start as; the app's usual defaults when absent. */
  settingsDefaults?: AppSettings;
  /** Export and erase. Absent in the memory preview, where nothing is stored. */
  data?: DataRepository;
  /** Ternaries: only an account has one, so absent on the phone. */
  ternary?: TernaryRepository;
  /** A phone syncing with an account. */
  sync?: SyncHandle;
  /** The log belongs to the signed-in account, so a missing name is filled in from its sign-up. */
  ownedByAccount?: boolean;
};

/** Local mock data — used when no Supabase keys are configured, and in tests. */
export function createMemoryBackend(): Backend {
  return {
    food: createMemoryFoodRepository(),
    weight: createMemoryWeightRepository(),
    settings: createMemorySettingsRepository(),
    waypoints: createMemoryWaypointsRepository(),
    steps: createMemoryStepsRepository(),
    restDays: createMemoryRestDaysRepository(),
    savedMeals: createMemorySavedMealsRepository(),
    medication: createMemoryMedicationRepository(),
    water: createMemoryWaterRepository(),
    mood: createMemoryMoodRepository(),
    digestion: createMemoryDigestionRepository(),
    sleep: createMemorySleepRepository(),
    sleepReader: null,
    mealCheckIns: createMemoryMealCheckInsRepository(),
    commonFoods: createMemoryCommonFoodsRepository(),
    movement: createMemoryMovementRepository(),
    dayNotes: createMemoryDayNotesRepository(),
    unwellDays: createMemoryUnwellDaysRepository(),
    barcodeFoods: createMemoryBarcodeFoodsRepository(),
    workouts: null,
    healthApp: createMemoryHealthAppRepository(),
    // Without Supabase, ternaries are tried in memory: join with the sample's code.
    ternary: createMemoryTernaryRepository(),
  };
}

/** The health app's, or sample steps in a demo build. */
export function createPhoneStepsRepository(): StepsRepository {
  if (sampleSteps())
    return createMemoryStepsRepository(undefined, sampleStepDays());
  const health = createHealthStepsRepository();
  return health ? withPastDayCache(health) : createUnavailableStepsRepository();
}

/** The health app's workouts, with past days read once a session. */
export function createPhoneWorkouts(): WorkoutsSource | null {
  const health = createHealthWorkouts();
  return health ? withPastDayCacheList(health, (w) => w.day) : null;
}

/** The health app's nights, with past days read once until the app comes back to the front. */
export function createPhoneSleep(): SleepReader | null {
  const health = createHealthSleep();
  return health ? withPastDayCacheList(health, sampleDay) : null;
}

/** A demo build pretends the health app is there, to go with its sample steps. */
export function createPhoneHealthApp(): HealthAppRepository {
  return sampleSteps()
    ? createMemoryHealthAppRepository()
    : createHealthAppRepository();
}

/** In memory with nothing in it: no sample log, weigh-ins or waypoints. */
export function createBlankMemoryBackend(): Backend {
  return {
    ...createMemoryBackend(),
    food: createMemoryFoodRepository([]),
    weight: createMemoryWeightRepository([]),
    waypoints: createMemoryWaypointsRepository(0, []),
    // Stands in for the phone's database when it can't be opened, so it starts like one.
    settingsDefaults: phoneSettings,
    ternary: undefined,
  };
}

/** Whether this phone will be shown setup, decided as `SettingsProvider` decides it. */
export async function isSetupPending(db: LocalDb): Promise<boolean> {
  const repo = createLocalSettingsRepository(db);
  const saved = await repo.load();
  const inUse = await isInUse(saved, () => repo.hasLoggedAnything());
  return !loadOnboarding(saved?.onboarding, inUse).wizardDone;
}

/** Everything on the phone, with nothing from the server. */
export function createLocalBackend(db: LocalDb): Backend {
  return {
    food: createLocalFoodRepository(db),
    weight: createLocalWeightRepository(db),
    settings: createLocalSettingsRepository(db),
    waypoints: createLocalWaypointsRepository(db),
    steps: createPhoneStepsRepository(),
    restDays: createLocalRestDaysRepository(db),
    savedMeals: createLocalSavedMealsRepository(db),
    medication: createLocalMedicationRepository(db),
    water: createLocalWaterRepository(db),
    mood: createLocalMoodRepository(db),
    digestion: createLocalDigestionRepository(db),
    sleep: createLocalSleepRepository(db),
    sleepReader: createPhoneSleep(),
    mealCheckIns: createLocalMealCheckInsRepository(db),
    commonFoods: createBundledCommonFoodsRepository(),
    movement: createLocalMovementRepository(db),
    dayNotes: createLocalDayNotesRepository(db),
    unwellDays: createLocalUnwellDaysRepository(db),
    barcodeFoods: createLocalBarcodeFoodsRepository(db),
    workouts: createPhoneWorkouts(),
    healthApp: createPhoneHealthApp(),
    data: createLocalDataRepository(db),
    settingsDefaults: phoneSettings,
  };
}

/**
 * Outside `Backend`, since it outlives sign-in. RevenueCat, else free in-memory in dev, else
 * unavailable, so a missing release key means no Plus, not refused saves.
 */
export function createPurchaseRepositories(dev: boolean = __DEV__): {
  subscription: SubscriptionRepository;
  tipJar: TipJarRepository;
} {
  const store = createStoreRepositories();
  if (store) return store;
  if (!dev) {
    console.warn(
      'No RevenueCat key for this platform: Tern Plus is unavailable',
    );
    return {
      subscription: createUnavailableSubscriptionRepository(),
      tipJar: createUnavailableTipJarRepository(),
    };
  }
  return {
    subscription: createMemorySubscriptionRepository(undefined, undefined, {
      accountsHavePlus: true,
      accountsAreSupporters: devSupporter(),
    }),
    tipJar: createMemoryTipJarRepository(),
  };
}

/** Counts hand grants; undefined without Supabase. */
export function createServerPlusGrant(): (() => Promise<boolean>) | undefined {
  return supabase ? createSupabasePlusSync(supabase) : undefined;
}

/** What only the account has: the server the phone syncs with, and what the server owns. */
export type Account = Pick<
  Backend,
  'commonFoods' | 'syncPlus' | 'consent' | 'ternary'
> & {
  /** Export and erase on the server, and the copy down when Plus ends. */
  data: DataRepository;
  syncServer: SyncServer;
};

/** Bound to the signed-in user's Supabase session. */
export function createAccount(): Account {
  if (!supabase) throw new Error('Supabase is not configured');
  return {
    commonFoods: createSupabaseCommonFoodsRepository(supabase),
    data: createSupabaseDataRepository(supabase),
    syncPlus: createSupabasePlusSync(supabase),
    syncServer: createSupabaseSyncServer(supabase),
    // Made-up friends alongside your real ternary, on a local development build only.
    ternary: sampleFriends()
      ? withSampleFriends(createSupabaseTernaryRepository(supabase))
      : createSupabaseTernaryRepository(supabase),
    consent: createSupabaseConsentRepository(supabase),
  };
}

/**
 * An account's log on the phone, synced: it reads and writes the phone's database like the
 * phone does, and `engine` keeps the account in step. `data` is what to export and erase.
 */
export function createSyncedBackend(
  db: LocalDb,
  account: Account,
  engine: SyncEngine,
  data: DataRepository,
): Backend {
  const watched = watchWrites(db);
  return {
    ...createLocalBackend(watched.db),
    commonFoods: account.commonFoods,
    syncPlus: account.syncPlus,
    consent: account.consent,
    ternary: account.ternary,
    data,
    // An account starts from the app's usual defaults, as it did before it synced.
    settingsDefaults: undefined,
    sync: { engine, onLocalWrite: watched.onWrite },
    ownedByAccount: true,
  };
}

/** The engine for an account's log on this phone. */
export const createAccountSyncEngine = (db: LocalDb, account: Account) =>
  createSyncEngine(db, account.syncServer);

const [BackendContext, useBackend] = createRequiredContext<Backend>(
  'useBackend',
  'BackendProvider',
);
export { useBackend };

/** Erase or restore remounts every Context below so all reload. */
export function BackendProvider({
  backend,
  children,
}: {
  backend: Backend;
  children: React.ReactNode;
}) {
  const [generation, setGeneration] = useState(0);
  const value = useMemo<Backend>(() => {
    const data = backend.data;
    if (!data) return backend;
    const reload = () => setGeneration((g) => g + 1);
    return {
      ...backend,
      data: {
        ...data,
        deleteAll: async () => {
          await data.deleteAll();
          reload();
        },
        deleteAccount: async () => {
          await data.deleteAccount();
          reload();
        },
        importAll: data.importAll
          ? async (copy, options) => {
              const added = await data.importAll!(copy, options);
              reload();
              return added;
            }
          : undefined,
      },
    };
  }, [backend]);
  return (
    <BackendContext.Provider value={value}>
      <React.Fragment key={generation}>{children}</React.Fragment>
    </BackendContext.Provider>
  );
}
