import type { AmountToMeasure } from './amountToMeasure';
import { countedPortion } from './countedPortion';
import { IngredientUnit } from './ingredientLine';
import { portionNamed } from './linePortions';
import { ListFood } from './listFood';
import { MatchingRules } from './matchingRules';
import { UsualWeights } from './usualWeights';

/** "2 cloves", "1 can", "3 slices". */
export function measureContainer(
  { line, name, portions, inUnit }: AmountToMeasure,
  unit: IngredientUnit,
) {
  if (
    unit === IngredientUnit.Slice &&
    !MatchingRules.SIZED_SLICE.test(line.text)
  ) {
    const usual = portions.find((p) => p.label === MatchingRules.USUAL_SLICE);
    if (usual) return inUnit(usual.label);
  }
  // A stalk of green onion is one of them.
  const portion =
    portionNamed(portions, unit, line.text) ??
    (unit === IngredientUnit.Stalk && name === ListFood.GreenOnions
      ? countedPortion(portions, name, line.size)
      : undefined);
  return portion ? inUnit(portion.label) : null;
}

/** "2 eggs": an amount with no unit. */
export function measureCounted({
  line,
  quantity,
  name,
  portions,
  usual,
  inUnit,
}: AmountToMeasure) {
  // The list's potato and cucumber are full-sized ones.
  // Nor can it count a small kind, or a yolk added to whole eggs.
  if (MatchingRules.UNCOUNTABLE.test(line.text)) return null;
  const part = MatchingRules.HERBS_BY_PART.includes(name)
    ? MatchingRules.HERB_PART.exec(line.text)?.[1]
    : undefined;
  const portion = part
    ? portionNamed(portions, /^l/i.test(part) ? 'leaf' : 'sprig', line.text)
    : countedPortion(portions, name, line.size);
  // A sheet of pastry is not the one small pastry the list counts.
  if (MatchingRules.SHEET.test(line.text) && !portion?.label.includes('sheet'))
    return null;
  if (portion) return inUnit(portion.label);
  const piece = usual ? UsualWeights.PIECE_GRAMS[name] : undefined;
  return piece ? inUnit(null, quantity * piece) : null;
}
