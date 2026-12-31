import React, { useCallback, useMemo, useRef, useState } from 'react';

import type { SavedMealsRepository } from './savedMeals.repository';
import { createRequiredContext } from '@shared/state/createRequiredContext';
import { useLoader } from '@shared/hooks/useLoader';
import { usePersist } from '@shared/hooks/usePersist';
import { newId } from '@shared/utils/id';
import type { FoodEntry } from '../food/models/foodEntry';
import {
  cleanName,
  cleanServings,
  findMealByName,
  isRecipe,
  recipeClash,
  SavedMealLimits,
  snapshotItems,
  sortMeals,
  validateMealName,
  type SavedMeal,
  type SavedMealItem,
} from './models/savedMeals';
import { t } from '@shared/i18n/i18n';
import { useMealDraft, type MealDraftState } from './hooks/useMealDraft';

type SaveOutcome =
  | { ok: true; replaced: boolean; meal: SavedMeal }
  | { ok: false; error: string };

type SavedMealsContextValue = MealDraftState & {
  /** Sorted by name. */
  meals: SavedMeal[];
  ready: boolean;
  reload: () => Promise<unknown>;
  /**
   * `servings` > 1 makes a recipe. Replaces a same-named meal (ignoring case), keeping its id,
   * so confirm first; a recipe is only replaced by a recipe.
   */
  saveMeal: (
    name: string,
    entries: FoodEntry[],
    servings?: number,
  ) => SaveOutcome;
  /** Never replaces a same-named meal; the error says so. */
  saveRecipe: (
    name: string,
    batch: SavedMealItem,
    servings: number,
  ) => SaveOutcome;
  /** A friend's shared recipe as your own meal. Never replaces a same-named one. */
  saveSharedMeal: (
    name: string,
    items: SavedMealItem[],
    servings: number,
  ) => SaveOutcome;
  /** Returns an error message, or null on success. */
  renameMeal: (id: string, name: string) => string | null;
  deleteMeal: (id: string) => void;
};

const [SavedMealsContext, useSavedMeals] =
  createRequiredContext<SavedMealsContextValue>(
    'useSavedMeals',
    'SavedMealsProvider',
  );
export { useSavedMeals };

/** Optimistic edits; a failed write reloads the list. */
export function SavedMealsProvider({
  repo,
  children,
}: {
  repo: SavedMealsRepository;
  children: React.ReactNode;
}) {
  const [meals, setMeals] = useState<SavedMeal[]>([]);
  // The latest list, so saveMeal/renameMeal can decide synchronously.
  const latest = useRef<SavedMeal[]>([]);
  latest.current = meals;

  // Updates the ref straight away (not just on the next render) so two edits
  // in the same moment each see the other's result.
  const commit = useCallback((next: SavedMeal[]) => {
    latest.current = next;
    setMeals(next);
  }, []);

  const { ready, reload } = useLoader(
    useCallback(() => repo.list(), [repo]),
    (list) => commit(sortMeals(list)),
    'Could not load saved meals',
  );
  const persistWith = usePersist(reload);
  const persist = useCallback(
    (write: Promise<unknown>) =>
      persistWith(write, {
        log: 'Could not save meal change',
        toast: t('domain.savedMealsContext.couldntSaveThatMeal'),
      }),
    [persistWith],
  );

  const saveMeal = useCallback(
    (name: string, entries: FoodEntry[], servings = 1): SaveOutcome => {
      const problem = validateMealName(name);
      if (problem) return { ok: false, error: problem };
      if (!entries.length)
        return {
          ok: false,
          error: t('domain.savedMealsContext.addSomeFoodsTo'),
        };

      const clean = cleanName(name);
      const items = snapshotItems(entries);
      const makes = cleanServings(servings);
      const existing = findMealByName(latest.current, clean);
      // A recipe isn't replaced by a meal of one serving: that would quietly turn it back
      // into a meal logged whole, losing how many servings it makes.
      if (existing && isRecipe(existing) && !isRecipe({ servings: makes }))
        return { ok: false, error: recipeClash(existing.name) };
      const meal: SavedMeal = existing
        ? { ...existing, name: clean, items, servings: makes }
        : {
            id: newId(),
            name: clean,
            items,
            servings: makes,
            createdAt: new Date().toISOString(),
          };

      commit(
        sortMeals(
          existing
            ? latest.current.map((m) => (m.id === meal.id ? meal : m))
            : [...latest.current, meal],
        ),
      );
      persist(repo.save(meal));
      return { ok: true, replaced: Boolean(existing), meal };
    },
    [repo, persist, commit],
  );

  const saveRecipe = useCallback(
    (name: string, batch: SavedMealItem, servings: number): SaveOutcome => {
      const problem = validateMealName(name);
      if (problem) return { ok: false, error: problem };
      const clean = cleanName(name);
      const clash = findMealByName(latest.current, clean);
      if (clash)
        return {
          ok: false,
          error: t('domain.savedMealsContext.youAlreadyHaveA', {
            name: clash.name,
          }),
        };
      const meal: SavedMeal = {
        id: newId(),
        name: clean,
        items: [batch],
        servings: cleanServings(servings),
        createdAt: new Date().toISOString(),
      };
      commit(sortMeals([...latest.current, meal]));
      persist(repo.save(meal));
      return { ok: true, replaced: false, meal };
    },
    [repo, persist, commit],
  );

  const saveSharedMeal = useCallback(
    (name: string, items: SavedMealItem[], servings: number): SaveOutcome => {
      const problem = validateMealName(name);
      if (problem) return { ok: false, error: problem };
      if (!items.length)
        return {
          ok: false,
          error: t('domain.savedMealsContext.thisRecipeHasNo'),
        };
      const clean = cleanName(name);
      const clash = findMealByName(latest.current, clean);
      if (clash)
        return {
          ok: false,
          error: t('domain.savedMealsContext.youAlreadyHaveA2', {
            name: clash.name,
          }),
        };
      const meal: SavedMeal = {
        id: newId(),
        name: clean,
        items: items.slice(0, SavedMealLimits.MAX_ITEMS),
        servings: cleanServings(servings),
        createdAt: new Date().toISOString(),
      };
      commit(sortMeals([...latest.current, meal]));
      persist(repo.save(meal));
      return { ok: true, replaced: false, meal };
    },
    [repo, persist, commit],
  );

  const renameMeal = useCallback(
    (id: string, name: string): string | null => {
      const problem = validateMealName(name);
      if (problem) return problem;
      const clean = cleanName(name);
      const meal = latest.current.find((m) => m.id === id);
      if (!meal) return t('domain.savedMealsContext.thatMealNoLonger');
      const clash = findMealByName(latest.current, clean);
      if (clash && clash.id !== id)
        return t('domain.savedMealsContext.youAlreadyHaveA2', {
          name: clash.name,
        });
      if (meal.name === clean) return null;

      const renamed = { ...meal, name: clean };
      commit(sortMeals(latest.current.map((m) => (m.id === id ? renamed : m))));
      persist(repo.save(renamed));
      return null;
    },
    [repo, persist, commit],
  );

  const deleteMeal = useCallback(
    (id: string) => {
      commit(latest.current.filter((m) => m.id !== id));
      persist(repo.remove(id));
    },
    [repo, persist, commit],
  );

  const storeMeal = useCallback(
    (meal: SavedMeal) => {
      const existing = latest.current.some((m) => m.id === meal.id);
      commit(
        sortMeals(
          existing
            ? latest.current.map((m) => (m.id === meal.id ? meal : m))
            : [...latest.current, meal],
        ),
      );
      persist(repo.save(meal));
    },
    [repo, persist, commit],
  );
  const mealDraft = useMealDraft(latest, storeMeal);

  const value = useMemo<SavedMealsContextValue>(
    () => ({
      meals,
      ready,
      reload,
      saveMeal,
      saveRecipe,
      saveSharedMeal,
      renameMeal,
      deleteMeal,
      ...mealDraft,
    }),
    [
      meals,
      ready,
      reload,
      saveMeal,
      saveRecipe,
      saveSharedMeal,
      renameMeal,
      deleteMeal,
      mealDraft,
    ],
  );

  return (
    <SavedMealsContext.Provider value={value}>
      {children}
    </SavedMealsContext.Provider>
  );
}
