import { AmountWords } from './amountWords';
import { IngredientSize, IngredientUnit } from './ingredientLine';
import { toNumber } from './toNumber';

function leadingUnit(text: string) {
  for (const [pattern, unit] of AmountWords.UNITS) {
    const found = pattern.exec(text);
    // A whole word only, so the "l" of "lemons" isn't litres.
    if (!found || /^\p{L}/u.test(text.slice(found[0].length))) continue;
    return { unit, rest: text.slice(found[0].length).replace(/^\./, '') };
  }
  return null;
}

/** Between the two ends of "2 to 3", or null when they don't read as a range. */
function middle(from: string, to: string, small: boolean): number | null {
  const low = toNumber(from, small);
  const high = toNumber(to.replace(AmountWords.RANGE_WORD, ''), small);
  if (!low || !high || high <= low || high > low * 3) return null;
  return (low + high) / 2;
}

export function readAmount(start: string, text: string) {
  let quantity: number | null = null;
  let unit: IngredientUnit | null = null;
  let size: IngredientSize | null = null;
  const amount = AmountWords.AMOUNT.exec(start);
  if (!amount) return { quantity, unit, size, rest: start };

  let rest = start
    .slice(amount[0].length)
    .replace(AmountWords.FILL, '')
    // "1/2 a lemon", "1/4 of an onion".
    .replace(/^(?:of )?an? (?=\p{L})/iu, '');
  // "2 large cloves": the size sits between the number and the unit.
  const [first, ...after] = rest.split(' ');
  const sized = AmountWords.SIZES.find(([pattern]) => pattern.test(first));
  if (sized) {
    size = sized[1];
    rest = after.join(' ');
  }
  const found = leadingUnit(rest);
  if (found) ({ unit, rest } = found);
  const small = unit === IngredientUnit.Gram || unit === IngredientUnit.Ml;
  quantity = amount[2]
    ? middle(amount[1], amount[2], small)
    : toNumber(amount[1], small);
  // A whole bird or a bone-in cut is much more than its meat.
  if (amount[2] && AmountWords.BONY.test(text)) quantity = null;
  // "3-8 oz packages" is three of them, not three to eight ounces.
  if (AmountWords.SIZED_RANGE.test(text)) quantity = null;
  rest = rest.replace(AmountWords.ALSO, '').trim();
  // "1/2 cup 113 g butter", "1 cup 2 sticks butter": the amount again, unbracketed.
  if (unit)
    rest = rest.replace(
      /^(?:or )?(?:\d+(?:\.\d+)?\s?(?:g|grams?|ml|oz|ounces?)|\d sticks?)\b\.?\s+(?=\p{L})/iu,
      '',
    );
  // "1/3 cup or 1 medium onion", "2 large or 3 small apples": the first is measured.
  rest = rest.replace(
    /^or (?:about )?\d[\d \/.]* ?(?:(?:cups?|tablespoons?|tbsps?|teaspoons?|tsps?|pounds?|lbs?|ounces?|oz|kg|grams?|g|ml)\b\.? ?)?(?=\p{L})/iu,
    '',
  );
  if (AmountWords.SECOND_AMOUNT.test(rest)) {
    quantity = null;
    rest = rest.replace(AmountWords.SECOND_AMOUNT, '');
  }
  // "1 1/2 teaspoons tsp olive oil".
  if (unit) {
    const twice = leadingUnit(rest);
    if (twice?.unit === unit) rest = twice.rest.trim();
  }
  if (
    unit === IngredientUnit.Ounce ||
    unit === IngredientUnit.Pound ||
    unit === IngredientUnit.Gram ||
    unit === IngredientUnit.Ml ||
    unit === IngredientUnit.Kilo
  )
    rest = rest.replace(
      /^(?:(?:\/\s*)?\d+\s?g)?\)?\s*(?:(?:cans?|tins?|jars?|bags?|box(?:es)?|packages?|pkgs?|packets?|packs?|containers?|tubes?|bottles?|logs?|loaf|wheels?|blocks?|sticks?)\b\.?\)?\s*(?:of\s+)?)+/i,
      '',
    );
  rest = rest.replace(/^(?:small|medium)[- ]to[- ](?=(?:medium|large)\b)/i, '');
  rest = rest.replace(/^(?:inch(?:es)?)\s+(?=.*\bginger\b)/i, '');
  // "1 cup or so milk", "2 tbsp or more olive oil".
  rest = rest.replace(/^or (?:so|more|less),? (?=\p{L})/iu, '');
  // A handful or a pack isn't one of the food.
  if (!unit && AmountWords.UNCOUNTED.test(rest)) quantity = null;
  // "1 2-inch piece ginger": two inches of it.
  const inches = AmountWords.INCHES.exec(rest);
  if (inches && quantity !== null) quantity *= toNumber(inches[1], false) ?? 1;
  // "1 can cream of chicken soup (10.5 oz)": the size written after it.
  const canSize = AmountWords.CAN_SIZE.exec(text);
  if (unit === IngredientUnit.Can && canSize && quantity !== null) {
    quantity *= Number(canSize[1]);
    unit = IngredientUnit.Ounce;
  }
  // "1 head green cabbage" is counted as the cabbage.
  if (!unit)
    rest = rest.replace(/^(?:whole )?heads?(?: of)?\s+(?!garlic)/i, '');
  // A packet of yeast is 2 1/4 teaspoons, of gelatin 7 g (USDA 175043, 169599).
  if (
    !unit &&
    quantity !== null &&
    /^(?:packages?|packets?|envelopes?|sachets?)\b.*\b(?:yeast|unflavou?red gelatin)/i.test(
      rest,
    )
  ) {
    quantity *= 7.2;
    unit = IngredientUnit.Gram;
    rest = rest.replace(/^\p{L}+\s+(?:of )?/u, '');
  }
  if (!unit && AmountWords.CONTAINER.test(rest)) {
    quantity = null;
    rest = rest.replace(AmountWords.CONTAINER, '');
  }
  return { quantity, unit, size, rest };
}
