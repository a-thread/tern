import React, { useCallback, useMemo, useRef, useState } from 'react';

import type { SavedMealsRepository } from './savedMeals.repository';
import { RemountMemory } from '@shared/state/remountMemory';
import { createRequiredContext } from '@shared/state/createRequiredContext';
import { useLoader } from '@shared/hooks/useLoader';
import { usePersist } from '@shared/hooks/usePersist';
import { newId } from '@shared/utils/id';
import type { FoodEntry } from '../food/models/foodEntry';
import {
  addItem,
  draftFromMeal,
  emptyDraft,
  removeItemAt,
  stepItemServings,
  validateDraft,
  type MealDraft,
} from './models/mealDraft';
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

type SaveOutcome =
  | { ok: true; replaced: boolean; meal: SavedMeal }
  | { ok: false; error: string };

type CommitOutcome =
  | { ok: true; meal: SavedMeal; created: boolean }
  | { ok: false; error: string };

type SavedMealsContextValue = {
  /** Sorted by name. */
  meals: SavedMeal[];
  ready: boolean;
  /** Reads the list again from storage. */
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

  /** The meal being built or edited, or null when none is open. */
  draft: MealDraft | null;
  /** Opens a draft: a copy of an existing meal, or an empty new one. */
  startDraft: (mealId?: string) => void;
  setDraftName: (name: string) => void;
  /** How many servings the draft makes (whole, 1–100). */
  setDraftServings: (servings: number) => void;
  addDraftItem: (item: SavedMealItem) => void;
  stepDraftItem: (index: number, delta: number) => void;
  removeDraftItem: (index: number) => void;
  discardDraft: () => void;
  /** Saves the draft (creating or updating the meal) and closes it. */
  commitDraft: () => CommitOutcome;
};

const [SavedMealsContext, useSavedMeals] =
  createRequiredContext<SavedMealsContextValue>(
    'useSavedMeals',
    'SavedMealsProvider',
  );
export { useSavedMeals };

/** Optimistic edits; a failed write reloads the list. */
const DRAFT = 'mealDraft';

export function SavedMealsProvider({
  repo,
  children,
}: {
  repo: SavedMealsRepository;
  children: React.ReactNode;
}) {
  const [meals, setMeals] = useState<SavedMeal[]>([]);
  const [draft, setDraft] = useState<MealDraft | null>(
    () => RemountMemory.get<MealDraft | null>(DRAFT) ?? null,
  );
  const draftRef = useRef<MealDraft | null>(draft);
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

  // Drafts. The ref is updated straight away so a food picked and a screen
  // change in the same moment see each other's result.
  const changeDraft = useCallback((next: MealDraft | null) => {
    draftRef.current = next;
    RemountMemory.set(DRAFT, next);
    setDraft(next);
  }, []);

  const startDraft = useCallback(
    (mealId?: string) => {
      const meal = mealId
        ? latest.current.find((m) => m.id === mealId)
        : undefined;
      changeDraft(meal ? draftFromMeal(meal) : emptyDraft());
    },
    [changeDraft],
  );

  const setDraftName = useCallback(
    (name: string) => {
      if (draftRef.current) changeDraft({ ...draftRef.current, name });
    },
    [changeDraft],
  );

  const setDraftServings = useCallback(
    (servings: number) => {
      if (draftRef.current)
        changeDraft({
          ...draftRef.current,
          servings: cleanServings(servings),
        });
    },
    [changeDraft],
  );

  const addDraftItem = useCallback(
    (item: SavedMealItem) => {
      const d = draftRef.current ?? emptyDraft();
      changeDraft({ ...d, items: addItem(d.items, item) });
    },
    [changeDraft],
  );

  const stepDraftItem = useCallback(
    (index: number, delta: number) => {
      const d = draftRef.current;
      if (d)
        changeDraft({ ...d, items: stepItemServings(d.items, index, delta) });
    },
    [changeDraft],
  );

  const removeDraftItem = useCallback(
    (index: number) => {
      const d = draftRef.current;
      if (d) changeDraft({ ...d, items: removeItemAt(d.items, index) });
    },
    [changeDraft],
  );

  const discardDraft = useCallback(() => changeDraft(null), [changeDraft]);

  const commitDraft = useCallback((): CommitOutcome => {
    const d = draftRef.current;
    if (!d)
      return { ok: false, error: t('domain.savedMealsContext.thereIsNoMeal') };
    const problem = validateDraft(d, latest.current);
    if (problem) return { ok: false, error: problem };

    const clean = cleanName(d.name);
    const existing = d.id
      ? latest.current.find((m) => m.id === d.id)
      : undefined;
    const meal: SavedMeal = existing
      ? { ...existing, name: clean, items: d.items, servings: d.servings }
      : {
          id: d.id ?? newId(),
          name: clean,
          items: d.items,
          servings: d.servings,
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
    changeDraft(null);
    return { ok: true, meal, created: !existing };
  }, [repo, persist, commit, changeDraft]);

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
      draft,
      startDraft,
      setDraftName,
      setDraftServings,
      addDraftItem,
      stepDraftItem,
      removeDraftItem,
      discardDraft,
      commitDraft,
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
      draft,
      startDraft,
      setDraftName,
      setDraftServings,
      addDraftItem,
      stepDraftItem,
      removeDraftItem,
      discardDraft,
      commitDraft,
    ],
  );

  return (
    <SavedMealsContext.Provider value={value}>
      {children}
    </SavedMealsContext.Provider>
  );
}
