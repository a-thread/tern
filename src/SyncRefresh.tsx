import { useEffect, useRef } from 'react';

import { useSync } from './domain/sync/SyncContext';
import { useSettings } from './domain/settings/SettingsContext';
import { useFood } from './domain/food/FoodContext';
import { useWeight } from './domain/weight/WeightContext';
import { useWaypoints } from './domain/waypoints/WaypointsContext';
import { useUnwellDays } from './domain/unwell-days/UnwellDaysContext';
import { useActivity } from './domain/activity/ActivityContext';
import { useSavedMeals } from './domain/saved-meals/SavedMealsContext';
import { useMedication } from './domain/medication/MedicationContext';
import { useWater } from './domain/water/WaterContext';
import { useMood } from './domain/mood/MoodContext';
import { useDigestion } from './domain/digestion/DigestionContext';
import { useSleep } from './domain/sleep/SleepContext';
import { useMealCheckIns } from './domain/meal-check-ins/MealCheckInsContext';
import { useMovement } from './domain/movement/MovementContext';
import { useDayNotes } from './domain/day-notes/DayNotesContext';

/** Reloads what another phone changed, once sync has brought it onto this one. Renders nothing. */
export function SyncRefresh() {
  const changed = useSync()?.changed;
  const reloadSettings = useSettings().reload;
  const reloads: Record<string, () => unknown> = {
    food_entries: useFood().reload,
    skipped_meals: useFood().reload,
    weight_entries: useWeight().reload,
    skipped_weigh_ins: useWeight().reload,
    waypoint_events: useWaypoints().reload,
    rest_days: useActivity().refresh,
    unwell_days: useUnwellDays().reload,
    saved_meals: useSavedMeals().reload,
    medication_doses: useMedication().reload,
    water_entries: useWater().reload,
    mood_checkins: useMood().reload,
    digestion_entries: useDigestion().reload,
    sleep_nights: useSleep().reloadLogged,
    meal_checkins: useMealCheckIns().reload,
    movement_entries: useMovement().reload,
    day_notes: useDayNotes().reload,
  };
  // Read when a sync lands, so the effect doesn't rerun each time a reload changes.
  const latest = useRef({ reloads, reloadSettings });
  latest.current = { reloads, reloadSettings };

  useEffect(() => {
    if (!changed) return;
    // Barcode foods are read when scanned, so there's nothing to reload for them.
    const run = new Set(
      [...changed.tables].map((t) => latest.current.reloads[t]).filter(Boolean),
    );
    const entries = Promise.allSettled([...run].map((reload) => reload()));
    // Settings last: a tracker switched on before its entries are read would lose their award.
    if (changed.tables.has('settings'))
      entries.then(() => latest.current.reloadSettings());
  }, [changed]);

  return null;
}
