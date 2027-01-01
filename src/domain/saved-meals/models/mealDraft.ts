import { dayTotals } from '../../food/models/foodEntry';
import { stepServings } from '../../food/models/servings';
import { amountOf, stepMeasure } from '../../food/models/measure';
import {
  cleanName,
  cleanServings,
  findMealByName,
  scaleServings,
  validateMealName,
  type SavedMeal,
  type SavedMealItem,
  SavedMealLimits,
} from './savedMeals';
import type { SearchResult } from '../../food/sources/searchResult';
import { t } from '@shared/i18n/i18n';

export class MealScale {
  static readonly STEP = 0.25;

  static readonly MIN = 0.25;

  static readonly MAX = 10;
}

export function stepScale(scale: number, direction: 1 | -1): number {
  const next =
    Math.round((scale + direction * MealScale.STEP) / MealScale.STEP) *
    MealScale.STEP;
  return Math.min(Math.max(next, MealScale.MIN), MealScale.MAX);
}

/** Totals for a saved meal's items at a scale (1 = as saved). */
export const scaledTotals = (items: SavedMealItem[], scale: number) =>
  dayTotals(
    items.map((i) => ({ ...i, servings: scaleServings(i.servings, scale) })),
  );

export enum LineProblem {
  NoMatch = 'noMatch',
  NoAmount = 'noAmount',
  NoType = 'noType',
  OnlyCooked = 'onlyCooked',
  NoRoom = 'noRoom',
}

/** A pasted line that couldn't be added; `result` is the food it seemed to name. */
export type UnreadLine = {
  text: string;
  reason: LineProblem;
  result?: SearchResult;
  /** What to search for when no food was found. */
  query?: string;
  /** The food at the line's amount, waiting only for a type. */
  item?: SavedMealItem;
  /** A food picked for this line, opening on the line's amount when it has that unit. */
  withLineAmount?: (food: SearchResult) => SearchResult;
};

export type PastedMeal = {
  name: string;
  servings: number | null;
  items: SavedMealItem[];
  unread: UnreadLine[];
};

/** A meal being built or edited, before it is saved. `id` is null for a new meal. */
export type MealDraft = {
  id: string | null;
  name: string;
  items: SavedMealItem[];
  servings: number;
  /** What the draft started as, to tell whether anything changed. */
  original: string;
  unread?: UnreadLine[];
  /** A pasted recipe that didn't say how many it serves. */
  servingsUnread?: boolean;
  /** Set by hand, so a pasted recipe leaves it alone. */
  nameTyped?: boolean;
  servingsSet?: boolean;
};

const fingerprint = (name: string, items: SavedMealItem[], servings: number) =>
  JSON.stringify([cleanName(name), items, servings]);

export const emptyDraft = (): MealDraft => ({
  id: null,
  name: '',
  items: [],
  servings: SavedMealLimits.MIN_SERVINGS,
  original: fingerprint('', [], SavedMealLimits.MIN_SERVINGS),
});

export const draftFromMeal = (meal: SavedMeal): MealDraft => ({
  id: meal.id,
  name: meal.name,
  items: meal.items.map((i) => ({ ...i })),
  servings: meal.servings,
  original: fingerprint(meal.name, meal.items, meal.servings),
});

/** `open` is the empty new meal being pasted into. */
export const draftFromPaste = (
  pasted: PastedMeal,
  open?: MealDraft | null,
): MealDraft => ({
  ...emptyDraft(),
  nameTyped: open?.nameTyped,
  servingsSet: open?.servingsSet,
  name: open?.nameTyped
    ? open.name
    : pasted.name.slice(0, SavedMealLimits.MAX_NAME_LENGTH),
  items: pasted.items.slice(0, SavedMealLimits.MAX_ITEMS),
  servings: open?.servingsSet ? open.servings : cleanServings(pasted.servings),
  servingsUnread: !open?.servingsSet && pasted.servings === null,
  // Foods that don't fit stay listed rather than disappearing.
  unread: [
    ...pasted.unread,
    ...pasted.items.slice(SavedMealLimits.MAX_ITEMS).map((i) => ({
      text: i.pastedLine ?? i.name,
      reason: LineProblem.NoRoom,
      query: i.name,
    })),
  ],
});

/** Pasting fills a meal, so it's only offered while a new one is empty. */
export const canPasteInto = (d: MealDraft) =>
  d.id === null && !d.items.length && !d.unread?.length;

export const isDraftDirty = (d: MealDraft) =>
  !!d.unread?.length || fingerprint(d.name, d.items, d.servings) !== d.original;

/** A message for the user, or null when the draft can be saved. */
export function validateDraft(d: MealDraft, meals: SavedMeal[]): string | null {
  const problem = validateMealName(d.name);
  if (problem) return problem;
  if (!d.items.length) return t('domain.mealDraft.addAtLeastOne');
  const clash = findMealByName(meals, d.name);
  if (clash && clash.id !== d.id) {
    return t('domain.mealDraft.youAlreadyHaveA', { name: clash.name });
  }
  return null;
}

export const addItem = (items: SavedMealItem[], item: SavedMealItem) =>
  items.length >= SavedMealLimits.MAX_ITEMS ? items : [...items, item];

/** Keeps the pasted line the old item came from. */
export const replaceItemAt = (
  items: SavedMealItem[],
  index: number,
  item: SavedMealItem,
) =>
  items.map((old, i) =>
    i === index ? { ...item, pastedLine: old.pastedLine } : old,
  );

/** An item as a food to open again, on the amount it has. */
export const itemAsFood = (item: SavedMealItem): SearchResult => ({
  id: `draft:${item.name}`,
  name: item.name,
  brand: item.brand,
  servingLabel: item.servingLabel,
  servings: item.servings,
  calories: item.calories,
  protein: item.protein,
  carbs: item.carbs,
  fat: item.fat,
  fiber: item.fiber,
  tier: item.tier,
  portions: item.measure?.portions,
  last: item.measure && {
    unit: item.measure.unit,
    quantity: item.measure.quantity,
  },
});

/** The food on another's amount, when it is weighed or has that unit. */
export const onAmountOf = (
  food: SearchResult,
  { measure }: SavedMealItem,
): SearchResult => {
  if (!measure) return food;
  const { unit, quantity } = measure;
  return unit === null || food.portions?.some((p) => p.label === unit)
    ? { ...food, last: { unit, quantity } }
    : food;
};

export const removeItemAt = (items: SavedMealItem[], index: number) =>
  items.filter((_, i) => i !== index);

/** Measured items step by their unit; others by quarter servings, never below a quarter. */
export function stepItemServings(
  items: SavedMealItem[],
  index: number,
  delta: number,
): SavedMealItem[] {
  return items.map((item, i) => {
    if (i !== index) return item;
    if (item.measure)
      return {
        ...item,
        ...amountOf(stepMeasure(item.measure, delta > 0 ? 1 : -1)),
      };
    return { ...item, servings: stepServings(item.servings, delta) };
  });
}
