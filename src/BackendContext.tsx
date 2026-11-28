import React, { useMemo, useState } from 'react';
import { createRequiredContext } from '@shared/state/createRequiredContext';
import { supabase } from '@shared/backend/supabase';
import {
  createMemoryFoodRepository,
  type FoodRepository,
} from './domain/food/food.repository';
import { createSupabaseFoodRepository } from './domain/food/food.repository.supabase';
import {
  createMemoryWeightRepository,
  type WeightRepository,
} from './domain/weight/weight.repository';
import { createSupabaseWeightRepository } from './domain/weight/weight.repository.supabase';
import {
  createMemorySettingsRepository,
  type SettingsRepository,
} from './domain/settings/settings.repository';
import { createSupabaseSettingsRepository } from './domain/settings/settings.repository.supabase';
import {
  createMemoryWaypointsRepository,
  type WaypointsRepository,
} from './domain/waypoints/waypoints.repository';
import { createSupabaseWaypointsRepository } from './domain/waypoints/waypoints.repository.supabase';
import {
  createMemoryStepsRepository,
  createUnavailableStepsRepository,
  type StepsRepository,
} from './domain/activity/steps.repository';
import { createHealthStepsRepository } from './domain/activity/steps.health';
import { sampleStepDays, sampleSteps } from './domain/activity/sampleSteps';
import {
  createMemoryRestDaysRepository,
  type RestDaysRepository,
} from './domain/activity/restDays.repository';
import { createSupabaseRestDaysRepository } from './domain/activity/restDays.repository.supabase';
import {
  createMemorySavedMealsRepository,
  type SavedMealsRepository,
} from './domain/saved-meals/savedMeals.repository';
import { createSupabaseSavedMealsRepository } from './domain/saved-meals/savedMeals.repository.supabase';
import {
  createMemoryMedicationRepository,
  type MedicationRepository,
} from './domain/medication/medication.repository';
import { createSupabaseMedicationRepository } from './domain/medication/medication.repository.supabase';
import {
  createMemoryWaterRepository,
  type WaterRepository,
} from './domain/water/water.repository';
import { createSupabaseWaterRepository } from './domain/water/water.repository.supabase';
import {
  createMemoryMoodRepository,
  type MoodRepository,
} from './domain/mood/mood.repository';
import { createSupabaseMoodRepository } from './domain/mood/mood.repository.supabase';
import {
  createMemoryMealCheckInsRepository,
  type MealCheckInsRepository,
} from './domain/meal-check-ins/mealCheckIns.repository';
import { createSupabaseMealCheckInsRepository } from './domain/meal-check-ins/mealCheckIns.repository.supabase';
import {
  createMemoryCommonFoodsRepository,
  type CommonFoodsRepository,
} from './domain/common-foods/commonFoods.repository';
import { createSupabaseCommonFoodsRepository } from './domain/common-foods/commonFoods.repository.supabase';
import {
  createMemoryMovementRepository,
  type MovementRepository,
} from './domain/movement/movement.repository';
import { createSupabaseMovementRepository } from './domain/movement/movement.repository.supabase';
import {
  createMemoryDayNotesRepository,
  type DayNotesRepository,
} from './domain/day-notes/dayNotes.repository';
import { createSupabaseDayNotesRepository } from './domain/day-notes/dayNotes.repository.supabase';
import { createLocalDayNotesRepository } from './domain/day-notes/dayNotes.repository.local';
import {
  createMemoryBarcodeFoodsRepository,
  type BarcodeFoodsRepository,
} from './domain/barcode-foods/barcodeFoods.repository';
import { createSupabaseBarcodeFoodsRepository } from './domain/barcode-foods/barcodeFoods.repository.supabase';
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
import { createLocalWaypointsRepository } from './domain/waypoints/waypoints.repository.local';
import { createLocalRestDaysRepository } from './domain/activity/restDays.repository.local';
import { createLocalSavedMealsRepository } from './domain/saved-meals/savedMeals.repository.local';
import { createLocalMedicationRepository } from './domain/medication/medication.repository.local';
import { createLocalWaterRepository } from './domain/water/water.repository.local';
import { createLocalMoodRepository } from './domain/mood/mood.repository.local';
import { createLocalMealCheckInsRepository } from './domain/meal-check-ins/mealCheckIns.repository.local';
import { createLocalMovementRepository } from './domain/movement/movement.repository.local';
import { createLocalDataRepository } from './domain/settings/dataRepository.local';
import {
  createMemorySubscriptionRepository,
  createUnavailableSubscriptionRepository,
  type SubscriptionRepository,
} from './domain/subscription/subscription.repository';
import { createStoreSubscriptionRepository } from './domain/subscription/subscription.revenuecat';
import { plusUnlocked } from './domain/subscription/plusUnlocked';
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
  mealCheckIns: MealCheckInsRepository;
  movement: MovementRepository;
  dayNotes: DayNotesRepository;
  barcodeFoods: BarcodeFoodsRepository;
  workouts: WorkoutsSource | null;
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
    mealCheckIns: createMemoryMealCheckInsRepository(),
    commonFoods: createMemoryCommonFoodsRepository(),
    movement: createMemoryMovementRepository(),
    dayNotes: createMemoryDayNotesRepository(),
    barcodeFoods: createMemoryBarcodeFoodsRepository(),
    workouts: null,
    // Without Supabase, ternaries are tried in memory: join with the sample's code.
    ternary: createMemoryTernaryRepository(),
  };
}

/** The health app's, or sample steps in a demo build. */
export function createPhoneStepsRepository(): StepsRepository {
  if (sampleSteps())
    return createMemoryStepsRepository(undefined, sampleStepDays());
  return createHealthStepsRepository() ?? createUnavailableStepsRepository();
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

/** Common foods are the bundled seed, since the shared table needs a sign-in. */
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
    mealCheckIns: createLocalMealCheckInsRepository(db),
    commonFoods: createMemoryCommonFoodsRepository(),
    movement: createLocalMovementRepository(db),
    dayNotes: createLocalDayNotesRepository(db),
    barcodeFoods: createLocalBarcodeFoodsRepository(db),
    workouts: createHealthWorkouts(),
    data: createLocalDataRepository(db),
    settingsDefaults: phoneSettings,
  };
}

/**
 * Outside `Backend`, since it outlives sign-in. Unlocked build, else RevenueCat, else free
 * in-memory in dev, else unavailable, so a missing release key means no Plus, not refused saves.
 */
export function createSubscriptionRepository(
  dev: boolean = __DEV__,
): SubscriptionRepository {
  if (plusUnlocked()) {
    return createMemorySubscriptionRepository({
      active: true,
      renews: false,
      expiresAt: null,
    });
  }
  const store = createStoreSubscriptionRepository();
  if (store) return store;
  if (!dev) {
    console.warn(
      'No RevenueCat key for this platform: Tern Plus is unavailable',
    );
    return createUnavailableSubscriptionRepository();
  }
  return createMemorySubscriptionRepository(undefined, undefined, {
    accountsHavePlus: true,
    accountsAreSupporters: devSupporter(),
  });
}

/** Counts hand grants; undefined without Supabase. */
export function createServerPlusGrant(): (() => Promise<boolean>) | undefined {
  return supabase ? createSupabasePlusSync(supabase) : undefined;
}

/** Repositories bound to the signed-in user's Supabase session. */
export function createRemoteBackend(): Backend {
  if (!supabase) throw new Error('Supabase is not configured');
  return {
    food: createSupabaseFoodRepository(supabase),
    weight: createSupabaseWeightRepository(supabase),
    settings: createSupabaseSettingsRepository(supabase),
    waypoints: createSupabaseWaypointsRepository(supabase),
    steps: createPhoneStepsRepository(),
    restDays: createSupabaseRestDaysRepository(supabase),
    savedMeals: createSupabaseSavedMealsRepository(supabase),
    medication: createSupabaseMedicationRepository(supabase),
    water: createSupabaseWaterRepository(supabase),
    mood: createSupabaseMoodRepository(supabase),
    mealCheckIns: createSupabaseMealCheckInsRepository(supabase),
    commonFoods: createSupabaseCommonFoodsRepository(supabase),
    movement: createSupabaseMovementRepository(supabase),
    dayNotes: createSupabaseDayNotesRepository(supabase),
    barcodeFoods: createSupabaseBarcodeFoodsRepository(supabase),
    workouts: createHealthWorkouts(),
    data: createSupabaseDataRepository(supabase),
    syncPlus: createSupabasePlusSync(supabase),
    // Made-up friends alongside your real ternary, on a local development build only.
    ternary: sampleFriends()
      ? withSampleFriends(createSupabaseTernaryRepository(supabase))
      : createSupabaseTernaryRepository(supabase),
    consent: createSupabaseConsentRepository(supabase),
  };
}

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
          ? async (copy) => {
              const added = await data.importAll!(copy);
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
