import { knownDensity, Volumes, VolumeUnit } from '@/domain/food/models/volume';
import type { AmountToMeasure } from './amountToMeasure';
import { IngredientUnit } from './ingredientLine';
import { portionNamed } from './linePortions';
import { MatchingRules } from './matchingRules';
import { UsualWeights } from './usualWeights';

function usualCupGrams(name: string, text: string): number | undefined {
  if (MatchingRules.STEEL_CUT.test(text)) return undefined;
  const kind = UsualWeights.KIND_CUP_GRAMS.find(
    (k) => k.foods.includes(name) && k.said.test(text),
  );
  return kind?.grams ?? UsualWeights.CUP_GRAMS[name];
}

export function measureSpoons(
  { line, quantity, name, portions, usual, inUnit }: AmountToMeasure,
  unit: IngredientUnit.Cup | IngredientUnit.Tbsp | IngredientUnit.Tsp,
) {
  const portion = portionNamed(portions, unit, line.text);
  if (portion) return inUnit(portion.label);
  const density = knownDensity(portions);
  if (density !== null)
    return inUnit(null, quantity * density * Volumes.HOUSEHOLD_ML[unit]);
  const cup = usual ? usualCupGrams(name, line.text) : undefined;
  return cup
    ? inUnit(null, quantity * cup * UsualWeights.SHARE_OF_CUP[unit])
    : null;
}

export function measurePinch({
  line,
  quantity,
  portions,
  inUnit,
}: AmountToMeasure) {
  const pinch = portionNamed(portions, IngredientUnit.Pinch, line.text);
  if (pinch) return inUnit(pinch.label);
  const spoon = portionNamed(portions, IngredientUnit.Tsp, line.text);
  return spoon ? inUnit(spoon.label, quantity * UsualWeights.PINCH_TSP) : null;
}

export function measureLiquid(
  { line, quantity, portions, inUnit }: AmountToMeasure,
  unit: IngredientUnit.FlOz | IngredientUnit.Ml | IngredientUnit.Litre,
) {
  const listed = (label: string) => portionNamed(portions, label, line.text);
  if (unit === IngredientUnit.FlOz && listed(VolumeUnit.FlOz))
    return inUnit(VolumeUnit.FlOz);
  const perUnit = {
    [IngredientUnit.FlOz]: Volumes.ML_PER_FL_OZ,
    [IngredientUnit.Ml]: 1,
    [IngredientUnit.Litre]: 1000,
  };
  const ml = quantity * perUnit[unit];
  if (listed(VolumeUnit.Ml)) return inUnit(VolumeUnit.Ml, ml);
  // A food listed in neither is weighed by its density.
  const density = knownDensity(portions);
  return density === null ? null : inUnit(null, ml * density);
}
