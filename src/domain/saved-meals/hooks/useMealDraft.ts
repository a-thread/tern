import { useCallback, useMemo, useRef, useState, type RefObject } from 'react';

import { RemountMemory } from '@shared/state/remountMemory';
import { newId } from '@shared/utils/id';
import { t } from '@shared/i18n/i18n';
import {
  addItem,
  draftFromMeal,
  draftFromPaste,
  emptyDraft,
  removeItemAt,
  stepItemServings,
  validateDraft,
  type MealDraft,
  type PastedMeal,
  type UnreadLine,
} from '../models/mealDraft';
import {
  cleanName,
  cleanServings,
  type SavedMeal,
  type SavedMealItem,
} from '../models/savedMeals';

type CommitOutcome =
  | { ok: true; meal: SavedMeal; created: boolean }
  | { ok: false; error: string };

export type MealDraftState = {
  draft: MealDraft | null;
  /** Opens a draft: a copy of an existing meal, or an empty new one. */
  startDraft: (mealId?: string) => void;
  startPastedDraft: (pasted: PastedMeal) => void;
  /** The pasted line the next added food replaces; null for an ordinary addition. */
  fixLine: (line: UnreadLine | null) => void;
  leaveOutLine: (index: number) => void;
  setDraftName: (name: string) => void;
  /** How many servings the draft makes (whole, 1–100). */
  setDraftServings: (servings: number) => void;
  addDraftItem: (item: SavedMealItem) => void;
  stepDraftItem: (index: number, delta: number) => void;
  removeDraftItem: (index: number) => void;
  discardDraft: () => void;
  commitDraft: () => CommitOutcome;
};

const DRAFT = 'mealDraft';

/** The meal being built or edited, kept through a remount. `store` adds or replaces by id. */
export function useMealDraft(
  latest: RefObject<SavedMeal[]>,
  store: (meal: SavedMeal) => void,
): MealDraftState {
  const [draft, setDraft] = useState<MealDraft | null>(
    () => RemountMemory.get<MealDraft | null>(DRAFT) ?? null,
  );
  const draftRef = useRef<MealDraft | null>(draft);

  // The ref is updated straight away so a food picked and a screen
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
    [latest, changeDraft],
  );

  const fixing = useRef<UnreadLine | null>(null);
  const fixLine = useCallback((line: UnreadLine | null) => {
    fixing.current = line;
  }, []);

  const startPastedDraft = useCallback(
    (pasted: PastedMeal) => {
      fixing.current = null;
      changeDraft(draftFromPaste(pasted, draftRef.current));
    },
    [changeDraft],
  );

  const leaveOutLine = useCallback(
    (index: number) => {
      const d = draftRef.current;
      if (d)
        changeDraft({ ...d, unread: d.unread?.filter((_, i) => i !== index) });
    },
    [changeDraft],
  );

  const setDraftName = useCallback(
    (name: string) => {
      if (draftRef.current)
        changeDraft({
          ...draftRef.current,
          name,
          nameTyped: !!name.trim(),
        });
    },
    [changeDraft],
  );

  const setDraftServings = useCallback(
    (servings: number) => {
      const d = draftRef.current;
      if (!d) return;
      const next = cleanServings(servings);
      changeDraft({
        ...d,
        servings: next,
        servingsUnread: false,
        // Minus at one serving changes nothing, so a recipe may still say.
        servingsSet: d.servingsSet || next !== d.servings,
      });
    },
    [changeDraft],
  );

  const addDraftItem = useCallback(
    (item: SavedMealItem) => {
      const d = draftRef.current ?? emptyDraft();
      const line = fixing.current;
      fixing.current = null;
      const items = addItem(
        d.items,
        line ? { ...item, pastedLine: line.text } : item,
      );
      // A full meal takes nothing, so its line stays.
      if (items === d.items) return;
      changeDraft({
        ...d,
        items,
        unread: d.unread?.filter((u) => u !== line),
      });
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
    const items = d.items.map(({ pastedLine: _line, ...item }) => item);
    const existing = d.id
      ? latest.current.find((m) => m.id === d.id)
      : undefined;
    const meal: SavedMeal = existing
      ? { ...existing, name: clean, items, servings: d.servings }
      : {
          id: d.id ?? newId(),
          name: clean,
          items,
          servings: d.servings,
          createdAt: new Date().toISOString(),
        };

    store(meal);
    changeDraft(null);
    return { ok: true, meal, created: !existing };
  }, [latest, store, changeDraft]);

  return useMemo(
    () => ({
      draft,
      startDraft,
      startPastedDraft,
      fixLine,
      leaveOutLine,
      setDraftName,
      setDraftServings,
      addDraftItem,
      stepDraftItem,
      removeDraftItem,
      discardDraft,
      commitDraft,
    }),
    [
      draft,
      startDraft,
      startPastedDraft,
      fixLine,
      leaveOutLine,
      setDraftName,
      setDraftServings,
      addDraftItem,
      stepDraftItem,
      removeDraftItem,
      discardDraft,
      commitDraft,
    ],
  );
}
