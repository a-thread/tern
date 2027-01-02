import { FoodNameWords } from './foodNameWords';
import type { IngredientLine } from './ingredientLine';
import { MatchingRules } from './matchingRules';
import { RenamedFoods } from './renamedFoods';

export const withoutDescribing = (food: string) =>
  food
    .split(' ')
    .filter((word) => !FoodNameWords.DESCRIBING.test(word))
    .join(' ');

const renamed = (food: string) =>
  RenamedFoods.RENAMED.reduce(
    (words, [pattern, name]) => words.replace(pattern, name),
    food,
  );

function coriander({ food, unit, text }: IngredientLine): string | undefined {
  if (
    !MatchingRules.CORIANDER.test(food) ||
    MatchingRules.CORIANDER_SPICE.test(food)
  )
    return undefined;
  const seed =
    MatchingRules.SPICE_UNITS.includes(unit) &&
    !MatchingRules.CORIANDER_HERB.test(text);
  return seed ? 'coriander seed' : 'coriander leaves';
}

function spoonedSpice({ food, unit, text }: IngredientLine) {
  if (!MatchingRules.SPICE_UNITS.includes(unit)) return undefined;
  return MatchingRules.SPOONED_SPICES.find(
    (s) => s.food.test(food) && !s.unless?.test(text),
  )?.spice;
}

/** What to search the list for. */
export function searchWords(line: IngredientLine): string {
  return spoonedSpice(line) ?? coriander(line) ?? renamed(line.food);
}
