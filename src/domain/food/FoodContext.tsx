import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createRequiredContext } from '@shared/state/createRequiredContext';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { PlanAhead } from '@shared/models/planAhead';
import { addDays } from '@shared/utils/date';
import { useLoader } from '@shared/hooks/useLoader';
import { usePersist } from '@shared/hooks/usePersist';
import { useAward } from '../waypoints/hooks/useAward';
import { allMealsLogged } from './models/meals';
import { newId } from '@shared/utils/id';
import { type FoodEntry, Meal, type NewFoodEntry } from './models/foodEntry';
import type { FoodRepository } from './food.repository';
import { WaypointSource } from '../waypoints/models/waypoint';
import { t } from '@shared/i18n/i18n';

type FoodContextValue = {
  /** What was eaten on the viewed day; empty until `loadedDay` matches it. Planned food is left out. */
  foodLog: FoodEntry[];
  /** Food planned for the viewed day and not yet marked eaten. Counted nowhere. */
  plannedLog: FoodEntry[];
  /** What new food joins: the plan on a day ahead, else what was eaten. For the logging screens. */
  workingLog: FoodEntry[];
  /** The day `foodLog` was loaded for; differs from the viewed day while it loads. */
  loadedDay: string | null;
  /** False until the first load finishes — don't derive "nothing logged" from an unloaded log. */
  ready: boolean;
  reload: () => Promise<unknown>;
  /** Eaten entries grouped by day for `from`..`to` inclusive, for averages and "recent foods". Days with nothing eaten are absent. */
  loadHistory: (
    from: string,
    to: string,
  ) => Promise<Record<string, FoodEntry[]>>;
  /** Meals marked "nothing today" by day for `from`..`to`, for the adaptive target. */
  loadSkippedHistory: (
    from: string,
    to: string,
  ) => Promise<Record<string, Meal[]>>;
  /** Adds to the viewed day, as planned on a day ahead. Every write is ignored before yesterday. */
  addFoodEntry: (entry: NewFoodEntry) => void;
  /** Adds several entries at once (e.g. a saved meal) as a single update. */
  addFoodEntries: (entries: NewFoodEntry[]) => void;
  updateFoodEntry: (id: string, patch: Partial<NewFoodEntry>) => void;
  removeFoodEntry: (id: string) => void;
  /** Adds a removed entry back, as a toast's Undo does. */
  restoreFoodEntry: (entry: NewFoodEntry) => void;
  /** Put back or swapped in, so not something newly eaten. */
  wasPutBack: (id: string) => boolean;
  /** Marks planned food as eaten, today or yesterday; only then does it count. */
  markEaten: (id: string) => void;
  /** Marks all of a meal's planned food eaten at once, under the same rule as `markEaten`. */
  markMealEaten: (meal: Meal) => void;
  /**
   * Copies food into the plan for each day given, today up to `PlanAhead.DAYS` ahead, into `toMeal` if given;
   * returns the days that took it. The viewed day takes a copy only into a different meal.
   */
  copyToDays: (
    entries: FoodEntry[],
    toDays: string[],
    toMeal?: Meal,
  ) => string[];
  /** One update and one write; returns what was added so it can be undone. */
  replaceFoodEntries: (ids: string[], entries: NewFoodEntry[]) => FoodEntry[];
  /** Core meals marked "nothing today" on the viewed day. Logging food to one un-marks it. */
  skippedMeals: Meal[];
  /** Marks (or unmarks) a core meal as "nothing today". Not on a day ahead. */
  setMealSkipped: (meal: Meal, skipped: boolean) => void;
};

class NoFood {
  static readonly NO_ENTRIES: FoodEntry[] = [];
  static readonly NO_MEALS: Meal[] = [];
}

const plannedIf = (planning: boolean) => (planning ? { planned: true } : {});

/** History without planned food: it counts toward no average, streak or "recent foods". */
function eatenOnly(byDay: Record<string, FoodEntry[]>) {
  const out: Record<string, FoodEntry[]> = {};
  for (const [day, entries] of Object.entries(byDay)) {
    const eaten = entries.filter((f) => !f.planned);
    if (eaten.length) out[day] = eaten;
  }
  return out;
}

const [FoodContext, useFood] = createRequiredContext<FoodContextValue>(
  'useFood',
  'FoodProvider',
);
export { useFood };

/** Optimistic edits; a failed write reloads the log so nothing unsaved stays on screen. */
export function FoodProvider({
  repo: food,
  children,
}: {
  repo: FoodRepository;
  children: React.ReactNode;
}) {
  // Eaten and planned together, as stored; split below so nothing counts planned food.
  const [dayLog, setFoodLog] = useState<FoodEntry[]>([]);
  const [skippedMeals, setSkippedMeals] = useState<Meal[]>([]);
  const { day, today, editable, planning } = useViewedDay();
  const writable = editable || planning;
  const foodLog = useMemo(() => dayLog.filter((f) => !f.planned), [dayLog]);
  const plannedLog = useMemo(() => dayLog.filter((f) => f.planned), [dayLog]);
  const [loadedDay, setLoadedDay] = useState<string | null>(null);

  // A toast's Undo can add to a day after another is on screen: that's saved, not shown.
  const viewing = useRef(day);
  viewing.current = day;
  const showAdded = useCallback(
    (to: string, change: (prev: FoodEntry[]) => FoodEntry[]) => {
      if (to === viewing.current) setFoodLog(change);
    },
    [],
  );

  const {
    ready,
    loaded: dayLoaded,
    reload,
  } = useLoader(
    useCallback(async () => {
      const [entries, skipped] = await Promise.all([
        food.load(day),
        food.loadSkipped(day),
      ]);
      return { day, entries, skipped };
    }, [food, day]),
    // The day the read was for: a reload after a failed write can come after the day changed.
    (loaded) => {
      setFoodLog(loaded.entries);
      setSkippedMeals(loaded.skipped);
      setLoadedDay(loaded.day);
    },
    'Could not load food log',
  );
  const persistWith = usePersist(reload);
  const persist = useCallback(
    (write: Promise<unknown>) =>
      persistWith(write, {
        log: 'Could not save food change',
        toast: t('domain.foodContext.couldntSaveThatChange'),
      }),
    [persistWith],
  );

  const loadHistory = useCallback(
    async (from: string, to: string) => eatenOnly(await food.history(from, to)),
    [food],
  );
  const loadSkippedHistory = useCallback(
    (from: string, to: string) => food.skippedHistory(from, to),
    [food],
  );

  const putBack = useRef(new Set<string>());
  const wasPutBack = useCallback((id: string) => putBack.current.has(id), []);

  const addFoodEntry = useCallback(
    (entry: NewFoodEntry) => {
      if (!writable) return;
      const full: FoodEntry = { ...entry, id: newId(), ...plannedIf(planning) };
      showAdded(day, (prev) => [...prev, full]);
      persist(food.add(day, full));
      return full;
    },
    [food, day, writable, planning, persist, showAdded],
  );

  // A plan isn't recorded: eating it later is new.
  const markPutBack = useCallback((entry: FoodEntry) => {
    if (!entry.planned) putBack.current.add(entry.id);
  }, []);

  const restoreFoodEntry = useCallback(
    (entry: NewFoodEntry) => {
      const added = addFoodEntry(entry);
      if (added) markPutBack(added);
    },
    [addFoodEntry, markPutBack],
  );

  const addFoodEntries = useCallback(
    (entries: NewFoodEntry[]) => {
      if (!entries.length || !writable) return;
      const full: FoodEntry[] = entries.map((e) => ({
        ...e,
        id: newId(),
        ...plannedIf(planning),
      }));
      showAdded(day, (prev) => [...prev, ...full]);
      persist(
        Promise.all(full.map((f) => food.add(day, f))).then(() => undefined),
      );
    },
    [food, day, writable, planning, persist, showAdded],
  );

  const updateFoodEntry = useCallback(
    (id: string, patch: Partial<NewFoodEntry>) => {
      if (!writable) return;
      setFoodLog((prev) =>
        prev.map((f) => (f.id === id ? { ...f, ...patch } : f)),
      );
      persist(food.update(id, patch));
    },
    [food, writable, persist],
  );

  const markEaten = useCallback(
    (id: string) => {
      if (!editable) return;
      setFoodLog((prev) =>
        prev.map((f) => (f.id === id ? { ...f, planned: undefined } : f)),
      );
      persist(food.update(id, { planned: false }));
    },
    [food, editable, persist],
  );

  const markMealEaten = useCallback(
    (meal: Meal) => {
      if (!editable) return;
      const ids = new Set(
        plannedLog.filter((f) => f.meal === meal).map((f) => f.id),
      );
      if (!ids.size) return;
      setFoodLog((prev) =>
        prev.map((f) => (ids.has(f.id) ? { ...f, planned: undefined } : f)),
      );
      persist(
        Promise.all(
          [...ids].map((id) => food.update(id, { planned: false })),
        ).then(() => undefined),
      );
    },
    [food, editable, plannedLog, persist],
  );

  // Copies always arrive as a plan, even for today: nothing counts until it's marked eaten.
  const copyToDays = useCallback(
    (entries: FoodEntry[], toDays: string[], toMeal?: Meal) => {
      const last = addDays(today, PlanAhead.DAYS);
      // Into the same meal on the same day would only double it.
      const intoOtherMeal =
        toMeal !== undefined && entries.every((e) => e.meal !== toMeal);
      const days = [...new Set(toDays)].filter(
        (d) => d >= today && d <= last && (d !== day || intoOtherMeal),
      );
      if (!entries.length || !days.length) return [];
      const copies = days.map((toDay) => ({
        toDay,
        full: entries.map((e): FoodEntry => ({
          ...e,
          id: newId(),
          meal: toMeal ?? e.meal,
          planned: true,
        })),
      }));
      // A copy into the viewed day shows at once, like any other add.
      const here = copies.find((c) => c.toDay === day);
      if (here) setFoodLog((prev) => [...prev, ...here.full]);
      // A meal given food here is no longer "nothing today".
      const unskip = here
        ? skippedMeals.filter((m) => here.full.some((f) => f.meal === m))
        : [];
      if (unskip.length)
        setSkippedMeals((prev) => prev.filter((m) => !unskip.includes(m)));
      persist(
        Promise.all([
          ...copies.flatMap(({ toDay, full }) =>
            full.map((f) => food.add(toDay, f)),
          ),
          ...unskip.map((m) => food.setSkipped(day, m, false)),
        ]).then(() => undefined),
      );
      return days;
    },
    [food, day, today, skippedMeals, persist],
  );

  const replaceFoodEntries = useCallback(
    (ids: string[], entries: NewFoodEntry[]): FoodEntry[] => {
      if (!writable || (!ids.length && !entries.length)) return [];
      const gone = new Set(ids);
      const full: FoodEntry[] = entries.map((e) => ({
        ...e,
        id: newId(),
        ...plannedIf(planning),
      }));
      full.forEach(markPutBack);
      showAdded(day, (prev) => [
        ...prev.filter((f) => !gone.has(f.id)),
        ...full,
      ]);
      persist(
        Promise.all([
          ...ids.map((id) => food.remove(id)),
          ...full.map((f) => food.add(day, f)),
        ]).then(() => undefined),
      );
      return full;
    },
    [food, day, writable, planning, persist, showAdded, markPutBack],
  );

  const removeFoodEntry = useCallback(
    (id: string) => {
      if (!writable) return;
      setFoodLog((prev) => prev.filter((f) => f.id !== id));
      persist(food.remove(id));
    },
    [food, writable, persist],
  );

  const setMealSkipped = useCallback(
    (meal: Meal, skipped: boolean) => {
      if (!editable) return;
      setSkippedMeals((prev) => {
        const rest = prev.filter((m) => m !== meal);
        return skipped ? [...rest, meal] : rest;
      });
      persist(food.setSkipped(day, meal, skipped));
    },
    [food, day, editable, persist],
  );

  // Meal awards follow the loaded day's log (today or yesterday). Waiting for the load keeps
  // an empty, unloaded log from taking them back.
  const loaded = loadedDay === day && editable;
  const award = { day, complete: dayLoaded };
  useAward(
    WaypointSource.Meals,
    allMealsLogged(foodLog, skippedMeals),
    loaded,
    award,
  );

  // Per-meal awards need food; "nothing today" only counts toward all meals.
  useAward(
    WaypointSource.Breakfast,
    foodLog.some((f) => f.meal === Meal.Breakfast),
    loaded,
    award,
  );
  useAward(
    WaypointSource.Lunch,
    foodLog.some((f) => f.meal === Meal.Lunch),
    loaded,
    award,
  );
  useAward(
    WaypointSource.Dinner,
    foodLog.some((f) => f.meal === Meal.Dinner),
    loaded,
    award,
  );

  // A meal with food in it isn't skipped, however the food got there.
  useEffect(() => {
    for (const meal of skippedMeals) {
      if (foodLog.some((f) => f.meal === meal)) setMealSkipped(meal, false);
    }
  }, [foodLog, skippedMeals, setMealSkipped]);

  // Another day's log stays out of sight while the viewed one loads.
  const current = loadedDay === day;
  const workingSource = planning ? plannedLog : foodLog;
  const value = useMemo<FoodContextValue>(
    () => ({
      foodLog: current ? foodLog : NoFood.NO_ENTRIES,
      plannedLog: current ? plannedLog : NoFood.NO_ENTRIES,
      workingLog: current ? workingSource : NoFood.NO_ENTRIES,
      loadedDay,
      ready,
      reload,
      loadHistory,
      loadSkippedHistory,
      addFoodEntry,
      addFoodEntries,
      updateFoodEntry,
      removeFoodEntry,
      restoreFoodEntry,
      wasPutBack,
      markEaten,
      markMealEaten,
      copyToDays,
      replaceFoodEntries,
      skippedMeals: current ? skippedMeals : NoFood.NO_MEALS,
      setMealSkipped,
    }),
    [
      current,
      workingSource,
      foodLog,
      plannedLog,
      loadedDay,
      ready,
      reload,
      loadHistory,
      loadSkippedHistory,
      addFoodEntry,
      addFoodEntries,
      updateFoodEntry,
      removeFoodEntry,
      restoreFoodEntry,
      wasPutBack,
      markEaten,
      markMealEaten,
      copyToDays,
      replaceFoodEntries,
      skippedMeals,
      setMealSkipped,
    ],
  );

  return <FoodContext.Provider value={value}>{children}</FoodContext.Provider>;
}
