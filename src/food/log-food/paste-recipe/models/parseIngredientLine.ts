import { AmountWords } from './amountWords';
import { FoodNameWords } from './foodNameWords';
import { IngredientUnit, type IngredientLine } from './ingredientLine';
import { normalised } from './normaliseAmounts';
import { readAmount } from './readAmount';
import { readFoodName } from './readFoodName';

function isSpoon(unit: IngredientUnit | null): boolean {
  return (
    unit === IngredientUnit.Cup ||
    unit === IngredientUnit.Tbsp ||
    unit === IngredientUnit.Tsp
  );
}

export function parseIngredientLine(raw: string): IngredientLine {
  const text = raw
    .replace(AmountWords.BULLET, '')
    .replace(AmountWords.LINK, '$1')
    .trim()
    // "(2) 25-ounce jars": a bracketed count is still the count.
    .replace(/^\((\d+)\)/, '$1');
  const read = readAmount(normalised(text), text);
  const { size, rest } = read;
  let { quantity, unit } = read;

  // "1 cup (120 g)": the weight beats a cup's or a single one's usual weight.
  const weighed = AmountWords.WRITTEN_WEIGHT.exec(text);
  const single = !unit && quantity === 1;
  if (
    weighed &&
    quantity !== null &&
    (single || isSpoon(unit)) &&
    !AmountWords.PACKED_OR_ADDED.test(text)
  ) {
    quantity = Number(weighed[1]);
    unit = /^g/i.test(weighed[2]) ? IngredientUnit.Gram : IngredientUnit.Ounce;
  }

  // "1/2 cup sugar plus 2 tbsp": an amount we can't add up.
  if (AmountWords.MORE_AFTER.test(text)) quantity = null;

  const named = readFoodName(rest.trim());
  let { food } = named;
  // Bone weighs in, so a whole turkey or a bone-in cut isn't that much meat.
  const byWeight =
    unit === IngredientUnit.Pound || unit === IngredientUnit.Kilo;
  if (byWeight && (AmountWords.BONE_IN.test(text) || /^turkey$/i.test(food)))
    quantity = null;
  // "2 limes, juiced": only the juice goes in.
  if (!unit && FoodNameWords.JUICED.test(text))
    food = food.replace(FoodNameWords.CITRUS, '$1 juice');
  for (const [pattern, trailing] of FoodNameWords.TRAILING_UNIT) {
    if (unit || !pattern.test(food)) continue;
    unit = trailing;
    food = food.replace(pattern, '$1');
  }
  // "4 boneless (skinless chicken breasts)": the food is in the bracket.
  if (!food && quantity !== null && /\([^()]*\p{L}[^()]*\)/u.test(text)) {
    const opened = parseIngredientLine(text.replace(/\(([^()]*)\)/, '$1'));
    if (opened.food) return { ...opened, text };
  }
  // "3 cloves" with no garlic named is the spice.
  if (!food && unit === IngredientUnit.Clove && /\bcloves?\b/i.test(text)) {
    food = 'cloves';
    unit = null;
  }
  return { text, quantity, unit, size: size ?? named.size, food };
}
