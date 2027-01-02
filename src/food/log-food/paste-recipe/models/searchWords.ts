import { FoodNameWords } from './foodNameWords';
import type { IngredientLine } from './ingredientLine';
import { MatchingRules } from './matchingRules';
import { RenamedFoods } from './renamedFoods';

export const withoutDescribing = (food: string) =>
  food
    .split(' ')
    .filter((word) => !FoodNameWords.DESCRIBING.test(word))
    .join(' ');

export function searchWords({ food, unit, text }: IngredientLine): string {
  if (/^pepper$/i.test(food) && MatchingRules.SPICE_UNITS.includes(unit))
    return 'black pepper';
  // A spoon of plain "ginger" is the ground spice.
  if (
    /^ginger$/i.test(food) &&
    MatchingRules.SPICE_UNITS.includes(unit) &&
    !/fresh|grated|minced|chopped|root|paste|piece/i.test(text)
  )
    return 'ground ginger';
  // A spoon of coriander is the ground seed; anything else is the herb.
  if (
    /\bcoriander( leaves| sprigs)?$/i.test(food) &&
    !/seed|ground|powder/i.test(food)
  )
    return MatchingRules.SPICE_UNITS.includes(unit) &&
      !/fresh|chopped|leaves|bunch|sprig/i.test(text)
      ? 'coriander seed'
      : 'coriander leaves';
  return RenamedFoods.RENAMED.reduce(
    (words, [pattern, name]) => words.replace(pattern, name),
    food,
  );
}
