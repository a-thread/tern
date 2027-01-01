import {
  searchCommonFoods,
  type CommonFoodIndex,
} from '@/domain/common-foods/models/commonFoods';
import {
  amountOf,
  startingMeasure,
  type Measure,
} from '@/domain/food/models/measure';
import { knownDensity, Volumes, VolumeUnit } from '@/domain/food/models/volume';
import { WeightUnit } from '@/domain/food/models/weight';
import type { Portion, SearchResult } from '@/domain/food/sources/searchResult';
import {
  LineProblem,
  type UnreadLine,
} from '@/domain/saved-meals/models/mealDraft';
import type { SavedMealItem } from '@/domain/saved-meals/models/savedMeals';
import type { Units } from '@shared/utils/units';
import {
  IngredientSize,
  IngredientUnit,
  type IngredientLine,
} from './ingredientLine';

// Words that describe the cut or state, dropped only when the full words find nothing.
const DESCRIBING =
  /^(fresh|chopped|minced|diced|sliced|grated|peeled|softened|melted|boneless|skinless|fresc[oa]s?|picad[oa]s?|rallad[oa]s?|ralad[oa]s?)$/i;

const COOKED = /\b(cooked|boiled|cocid[oa]s?|cozid[oa]s?)\b/i;
const CANDIDATES = 8;

/** The best match, then others of the same name: "Oats" comes listed raw, rolled and steel cut. */
function findFoods(index: CommonFoodIndex, food: string): SearchResult[] {
  const plainer = food
    .split(' ')
    .filter((word) => !DESCRIBING.test(word))
    .join(' ');
  let found = searchCommonFoods(index, food, CANDIDATES);
  if (!found.length) found = searchCommonFoods(index, plainer, CANDIDATES);
  return found.filter((r) => r.name === found[0].name);
}

/** The portion that counts one of the food: "large egg", "medium carrot", "breast". */
function countedPortion(
  portions: Portion[],
  name: string,
  size: IngredientSize | null,
): Portion | undefined {
  const words = name.split(',')[0].toLowerCase().split(' ');
  const noun = words[words.length - 1].replace(/(oes|s)$/, (end) =>
    end === 'oes' ? 'o' : '',
  );
  // Recipes mean large eggs unless they say otherwise.
  const wanted =
    size ?? (noun === 'egg' ? IngredientSize.Large : IngredientSize.Medium);
  const labelled = (label: string) => portions.find((p) => p.label === label);
  // Only a portion that counts the food itself, never a slice or a piece of it.
  return labelled(`${wanted} ${noun}`) ?? (size ? undefined : labelled(noun));
}

/** The amount in one of the food's own units, or null when it can't be told. */
function measureFor(
  line: IngredientLine,
  result: SearchResult,
  start: Measure,
): Measure | null {
  const { quantity, unit } = line;
  if (quantity === null) return null;
  const inUnit = (label: string | null, amount = quantity): Measure => ({
    ...start,
    unit: label,
    quantity: Math.round(amount * 100) / 100,
  });
  const labelled = (word: string) =>
    start.portions.find((p) => p.label === word) ??
    start.portions.find((p) => p.label.startsWith(word));

  switch (unit) {
    case IngredientUnit.Gram:
      return inUnit(null);
    case IngredientUnit.Kilo:
      return inUnit(null, quantity * 1000);
    case IngredientUnit.Ounce:
      return inUnit(WeightUnit.Oz);
    case IngredientUnit.Pound:
      return inUnit(WeightUnit.Lb);
    case IngredientUnit.Clove:
    case IngredientUnit.Slice: {
      const portion = labelled(unit);
      return portion ? inUnit(portion.label) : null;
    }
    case IngredientUnit.Ml:
    case IngredientUnit.Litre: {
      const ml = unit === IngredientUnit.Litre ? quantity * 1000 : quantity;
      if (labelled(VolumeUnit.Ml)) return inUnit(VolumeUnit.Ml, ml);
      const density = knownDensity(start.portions);
      return density === null ? null : inUnit(null, ml * density);
    }
    case IngredientUnit.Cup:
    case IngredientUnit.Tbsp:
    case IngredientUnit.Tsp: {
      const portion = labelled(unit);
      if (portion) return inUnit(portion.label);
      const density = knownDensity(start.portions);
      return density === null
        ? null
        : inUnit(null, quantity * density * Volumes.HOUSEHOLD_ML[unit]);
    }
    case null: {
      const portion = countedPortion(start.portions, result.name, line.size);
      return portion ? inUnit(portion.label) : null;
    }
  }
}

export function matchIngredients(
  lines: IngredientLine[],
  index: CommonFoodIndex,
  { units, showTiers }: { units: Units; showTiers: boolean },
): { items: SavedMealItem[]; unread: UnreadLine[] } {
  const items: SavedMealItem[] = [];
  const unread: UnreadLine[] = [];
  for (const line of lines) {
    const found = line.food ? findFoods(index, line.food) : [];
    if (!found.length) {
      unread.push({ text: line.text, reason: LineProblem.NoMatch });
      continue;
    }
    // Recipes list dry weights, so a cooked food would count far too little.
    const asWritten = COOKED.test(line.text)
      ? found
      : found.filter((r) => !COOKED.test(r.detail ?? ''));
    if (!asWritten.length) {
      unread.push({
        text: line.text,
        reason: LineProblem.OnlyCooked,
        result: found[0],
      });
      continue;
    }
    const measured = asWritten.map((result) => ({
      result,
      measure: measureFor(line, result, startingMeasure(result, 100, units)),
    }));
    const { result, measure } = measured.find((m) => m.measure) ?? measured[0];
    if (!measure) {
      unread.push({ text: line.text, reason: LineProblem.NoAmount, result });
      continue;
    }
    // Food types are asked for, not guessed.
    if (showTiers && result.tier === null) {
      unread.push({ text: line.text, reason: LineProblem.NoType, result });
      continue;
    }
    items.push({
      name: result.name,
      ...amountOf(measure),
      tier: result.tier ?? 1,
      tierOverridden: false,
      pastedLine: line.text,
    });
  }
  return { items, unread };
}
