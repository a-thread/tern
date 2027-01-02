import type { Measure } from '@/domain/food/models/measure';
import { WeightUnit } from '@/domain/food/models/weight';
import type { AmountToMeasure } from './amountToMeasure';
import { IngredientUnit, type IngredientLine } from './ingredientLine';
import { usablePortions } from './linePortions';
import { measureContainer, measureCounted } from './measureCounted';
import { measureLiquid, measurePinch, measureSpoons } from './measureVolume';

/** The amount in one of the food's own units, or null when it can't be told. */
export function measureFor(
  line: IngredientLine,
  name: string,
  start: Measure,
  /** Whether to fall back on a usual weight, once no entry of the food has its own. */
  usual = false,
): Measure | null {
  const { quantity, unit } = line;
  if (quantity === null) return null;
  const inUnit = (label: string | null, count = quantity): Measure => ({
    ...start,
    unit: label,
    // Grams worked out from a spoon needn't show hundredths.
    quantity:
      label === null && count >= 10
        ? Math.round(count)
        : Math.round(count * 100) / 100,
  });
  const amount: AmountToMeasure = {
    line,
    quantity,
    name,
    portions: usablePortions(line, start.portions),
    usual,
    inUnit,
  };

  switch (unit) {
    case null:
      return measureCounted(amount);
    case IngredientUnit.Gram:
      return inUnit(null);
    case IngredientUnit.Kilo:
      return inUnit(null, quantity * 1000);
    case IngredientUnit.Ounce:
      return inUnit(WeightUnit.Oz);
    case IngredientUnit.Pound:
      return inUnit(WeightUnit.Lb);
    case IngredientUnit.Cup:
    case IngredientUnit.Tbsp:
    case IngredientUnit.Tsp:
      return measureSpoons(amount, unit);
    case IngredientUnit.Pinch:
      return measurePinch(amount);
    case IngredientUnit.FlOz:
    case IngredientUnit.Ml:
    case IngredientUnit.Litre:
      return measureLiquid(amount, unit);
    default:
      return measureContainer(amount, unit);
  }
}
