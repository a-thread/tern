import React from 'react';
import LoadingScreen from '@shared/components/LoadingScreen/LoadingScreen';
import { DayKeyProvider } from '@shared/hooks/useDayKey';
import { ViewedDayProvider } from '@shared/state/ViewedDayContext';
import { TrendRangeProvider } from '@shared/state/TrendRangeContext';
import {
  SettingsProvider,
  useSettings,
} from './domain/settings/SettingsContext';
import { useAuth } from './domain/auth/AuthContext';
import { DataProvider } from './domain/settings/DataContext';
import { RemindersSync } from './RemindersSync';
import { SyncRefresh } from './SyncRefresh';
import { SyncProvider } from './domain/sync/SyncContext';
import { FoodProvider, useFood } from './domain/food/FoodContext';
import { SavedMealsProvider } from './domain/saved-meals/SavedMealsContext';
import { CommonFoodsProvider } from './domain/common-foods/CommonFoodsContext';
import { WeightProvider, useWeight } from './domain/weight/WeightContext';
import {
  WaypointsProvider,
  useWaypoints,
} from './domain/waypoints/WaypointsContext';
import {
  UnwellDaysProvider,
  useUnwellDays,
} from './domain/unwell-days/UnwellDaysContext';
import {
  ActivityProvider,
  useActivity,
} from './domain/activity/ActivityContext';
import {
  MedicationProvider,
  useMedication,
} from './domain/medication/MedicationContext';
import { WaterProvider, useWater } from './domain/water/WaterContext';
import { MoodProvider, useMood } from './domain/mood/MoodContext';
import {
  DigestionProvider,
  useDigestion,
} from './domain/digestion/DigestionContext';
import { SleepProvider, useSleep } from './domain/sleep/SleepContext';
import {
  MealCheckInsProvider,
  useMealCheckIns,
} from './domain/meal-check-ins/MealCheckInsContext';
import {
  MovementProvider,
  useMovement,
} from './domain/movement/MovementContext';
import {
  DayNotesProvider,
  useDayNotes,
} from './domain/day-notes/DayNotesContext';
import { TernaryProvider } from './domain/ternary/TernaryContext';
import { useBackend, type Backend } from './BackendContext';
import { assertProviderOrder, type ProviderSpec } from './providerOrder';

type Entry = ProviderSpec & {
  wrap: (children: React.ReactNode, backend: Backend) => React.ReactNode;
};

/** Settings imports no other domain, so the sign-up name is read here. */
function AccountSettings({
  backend,
  children,
}: {
  backend: Backend;
  children: React.ReactNode;
}) {
  const name = useAuth()?.session?.user.user_metadata?.first_name;
  return (
    <SettingsProvider
      repo={backend.settings}
      defaults={backend.settingsDefaults}
      ownedByAccount={backend.ownedByAccount}
      signedUpName={name}
    >
      {children}
    </SettingsProvider>
  );
}

/** Outermost first, each with what it needs; the order is checked at startup. */
const PROVIDERS: readonly Entry[] = [
  {
    // Outermost, so every Context below can be told when another phone changed its data.
    name: 'sync',
    needs: [],
    wrap: (c, b) => <SyncProvider sync={b.sync}>{c}</SyncProvider>,
  },
  {
    name: 'settings',
    needs: [],
    wrap: (c, b) => <AccountSettings backend={b}>{c}</AccountSettings>,
  },
  {
    name: 'data',
    needs: [],
    wrap: (c, b) => <DataProvider repo={b.data}>{c}</DataProvider>,
  },
  {
    name: 'waypoints',
    needs: [],
    wrap: (c, b) => (
      <WaypointsProvider repo={b.waypoints}>{c}</WaypointsProvider>
    ),
  },
  {
    // Above Activity and Food, which leave unwell days out of what they compute.
    name: 'unwellDays',
    needs: [],
    wrap: (c, b) => (
      <UnwellDaysProvider repo={b.unwellDays}>{c}</UnwellDaysProvider>
    ),
  },
  {
    name: 'food',
    needs: ['waypoints', 'unwellDays'],
    wrap: (c, b) => <FoodProvider repo={b.food}>{c}</FoodProvider>,
  },
  {
    name: 'savedMeals',
    needs: [],
    wrap: (c, b) => (
      <SavedMealsProvider repo={b.savedMeals}>{c}</SavedMealsProvider>
    ),
  },
  {
    // Not in LoadGate: search works without it until the list arrives.
    name: 'commonFoods',
    needs: [],
    wrap: (c, b) => (
      <CommonFoodsProvider repo={b.commonFoods}>{c}</CommonFoodsProvider>
    ),
  },
  {
    name: 'weight',
    needs: ['settings', 'waypoints'],
    wrap: (c, b) => <WeightProvider repo={b.weight}>{c}</WeightProvider>,
  },
  {
    name: 'medication',
    needs: ['settings', 'waypoints'],
    wrap: (c, b) => (
      <MedicationProvider repo={b.medication}>{c}</MedicationProvider>
    ),
  },
  {
    name: 'water',
    needs: ['settings', 'waypoints'],
    wrap: (c, b) => <WaterProvider repo={b.water}>{c}</WaterProvider>,
  },
  {
    name: 'mood',
    needs: ['settings', 'waypoints'],
    wrap: (c, b) => <MoodProvider repo={b.mood}>{c}</MoodProvider>,
  },
  {
    name: 'digestion',
    needs: ['settings'],
    wrap: (c, b) => (
      <DigestionProvider repo={b.digestion}>{c}</DigestionProvider>
    ),
  },
  {
    name: 'sleep',
    needs: ['settings'],
    wrap: (c, b) => (
      <SleepProvider repo={b.sleep} reader={b.sleepReader}>
        {c}
      </SleepProvider>
    ),
  },
  {
    name: 'mealCheckIns',
    needs: ['settings'],
    wrap: (c, b) => (
      <MealCheckInsProvider repo={b.mealCheckIns}>{c}</MealCheckInsProvider>
    ),
  },
  {
    name: 'dayNotes',
    needs: ['settings'],
    wrap: (c, b) => <DayNotesProvider repo={b.dayNotes}>{c}</DayNotesProvider>,
  },
  {
    name: 'movement',
    needs: ['settings', 'waypoints'],
    wrap: (c, b) => (
      <MovementProvider repo={b.movement} workouts={b.workouts}>
        {c}
      </MovementProvider>
    ),
  },
  {
    name: 'activity',
    needs: ['settings', 'waypoints', 'movement', 'unwellDays'],
    wrap: (c, b) => (
      <ActivityProvider
        steps={b.steps}
        restDays={b.restDays}
        healthApp={b.healthApp}
      >
        {c}
      </ActivityProvider>
    ),
  },
  {
    // Not in LoadGate: Journey shows the ternary's card once it arrives.
    // App-wide, since the Journey tab and the ternary's own stack both read it.
    name: 'ternary',
    needs: ['settings', 'waypoints'],
    wrap: (c, b) => <TernaryProvider repo={b.ternary}>{c}</TernaryProvider>,
  },
];

assertProviderOrder(PROVIDERS);

/** App-wide providers, rendered inside BackendProvider by AuthGate. */
export function AppProviders({ children }: { children: React.ReactNode }) {
  const backend = useBackend();
  const inner = (
    <>
      <LoadGate>{children}</LoadGate>
      <RemindersSync />
      <SyncRefresh />
    </>
  );
  const tree = PROVIDERS.reduceRight<React.ReactNode>(
    (child, p) => p.wrap(child, backend),
    inner,
  );
  return (
    <DayKeyProvider>
      <ViewedDayProvider>
        <TrendRangeProvider>{tree}</TrendRangeProvider>
      </ViewedDayProvider>
    </DayKeyProvider>
  );
}

/** Holds the UI back until every domain has loaded, so no screen flashes defaults or zeros. */
function LoadGate({ children }: { children: React.ReactNode }) {
  const ready = [
    useSettings().ready,
    useFood().ready,
    useUnwellDays().ready,
    useWeight().ready,
    useMedication().ready,
    useWater().ready,
    useMood().ready,
    useDigestion().ready,
    useSleep().ready,
    useMealCheckIns().ready,
    useMovement().ready,
    useDayNotes().ready,
    useWaypoints().ready,
    useActivity().ready,
  ].every(Boolean);

  if (!ready) {
    return <LoadingScreen />;
  }
  return <>{children}</>;
}
