import { IngredientUnit, type IngredientLine } from './ingredientLine';
import { MatchingRules } from './matchingRules';
import { UsualWeights } from './usualWeights';

/** Innermost first, as one aside can hold another. */
function withoutAsides(text: string): string {
  const next = text.replace(MatchingRules.ASIDE, '');
  return next === text ? text : withoutAsides(next);
}

/** Whether the amount is of cooked food, as the line words it. */
export function statesCooked({ text, unit }: IngredientLine): boolean {
  const said = withoutAsides(text).replace(MatchingRules.COOKING_STEP, '');
  return MatchingRules.COOKED.test(
    MatchingRules.WEIGHT_UNITS.includes(unit)
      ? said.replace(MatchingRules.COOKED_AFTER, '')
      : said,
  );
}

export function saysCooked(line: IngredientLine): boolean {
  const { text } = line;
  return (
    statesCooked(line) ||
    MatchingRules.CUT_UP_MEAT.test(text) ||
    MatchingRules.GRILLED_MEAT.test(text)
  );
}

export function fromCan({ text, quantity, unit }: IngredientLine): boolean {
  if (MatchingRules.FROM_DRY.test(text)) return false;
  if (MatchingRules.WEIGHED_DRAINED.test(text)) return true;
  if (MatchingRules.FROM_CAN.test(text)) return true;
  return (
    MatchingRules.DRAINED.test(text) &&
    unit === IngredientUnit.Ounce &&
    UsualWeights.CAN_OUNCES.includes(quantity ?? 0)
  );
}

/** The line with a can's weight cut to what is left once drained. */
export function drained(line: IngredientLine): IngredientLine {
  const canned =
    (line.unit === IngredientUnit.Ounce || line.unit === IngredientUnit.Gram) &&
    fromCan(line) &&
    !MatchingRules.WEIGHED_DRAINED.test(line.text) &&
    !MatchingRules.KEPT_LIQUID.test(line.text) &&
    MatchingRules.CANNED_PULSES.test(line.food);
  return canned && line.quantity !== null
    ? { ...line, quantity: line.quantity * UsualWeights.DRAINED_SHARE }
    : line;
}
