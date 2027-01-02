import { IngredientUnit, type IngredientLine } from './ingredientLine';
import { MatchingRules } from './matchingRules';
import { UsualWeights } from './usualWeights';

export function saysCooked({ text }: IngredientLine): boolean {
  return (
    MatchingRules.COOKED.test(text.replace(MatchingRules.ASIDE, '')) ||
    MatchingRules.CUT_UP_MEAT.test(text) ||
    /\b(rotisserie|grilled|leftover)\b.*\b(chicken|turkey)\b/i.test(text)
  );
}

export function fromCan({ text, quantity, unit }: IngredientLine): boolean {
  if (MatchingRules.FROM_DRY.test(text)) return false;
  if (MatchingRules.WEIGHED_DRAINED.test(text)) return true;
  if (MatchingRules.FROM_CAN.test(text)) return true;
  return (
    /\bdrained\b/i.test(text) &&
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
    !/undrained|(not|don't|do not) drain|with (the |its )?(liquid|juice)/i.test(
      line.text,
    ) &&
    MatchingRules.CANNED_PULSES.test(line.food);
  return canned && line.quantity !== null
    ? { ...line, quantity: line.quantity * UsualWeights.DRAINED_SHARE }
    : line;
}
