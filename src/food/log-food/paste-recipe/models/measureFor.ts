import type { Measure } from '@/domain/food/models/measure';
import { knownDensity, Volumes, VolumeUnit } from '@/domain/food/models/volume';
import { WeightUnit } from '@/domain/food/models/weight';
import { countedPortion } from './countedPortion';
import { IngredientUnit, type IngredientLine } from './ingredientLine';
import { saysCooked } from './lineClues';
import { MatchingRules } from './matchingRules';
import { usualCupGrams } from './usualCupGrams';
import { UsualWeights } from './usualWeights';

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
  // Quinoa's "cup, cooked" would count a dry cup as a third of what it is.
  // Its plain "cup" of pistachios is of nuts in the shell.
  const shelled = start.portions.some((p) => p.label === 'cup, without shell');
  const portions = start.portions.filter((p) => {
    if (shelled && p.label === 'cup') return false;
    if (!saysCooked(line) && MatchingRules.COOKED_PORTION.test(p.label))
      return false;
    const form = MatchingRules.OTHER_FORM.exec(p.label)?.[1];
    return !form || line.text.toLowerCase().includes(form.split(' ')[0]);
  });
  const inUnit = (label: string | null, amount = quantity): Measure => ({
    ...start,
    unit: label,
    // Grams worked out from a spoon needn't show hundredths.
    quantity:
      label === null && amount >= 10
        ? Math.round(amount)
        : Math.round(amount * 100) / 100,
  });
  // "cup, chopped" when the line says chopped, else a plain cup, else the first kind of cup.
  const labelled = (word: string) => {
    const ofUnit = portions.filter((p) =>
      new RegExp(`^${word}s?\\b`).test(p.label),
    );
    const said = line.text.toLowerCase();
    return (
      ofUnit.find((p) => said.includes(p.label.split(', ')[1] ?? '\n')) ??
      ofUnit.find((p) => p.label === word) ??
      ofUnit[0]
    );
  };

  switch (unit) {
    case IngredientUnit.Gram:
      return inUnit(null);
    case IngredientUnit.Kilo:
      return inUnit(null, quantity * 1000);
    case IngredientUnit.Ounce:
      return inUnit(WeightUnit.Oz);
    case IngredientUnit.Pound:
      return inUnit(WeightUnit.Lb);
    case IngredientUnit.Slice: {
      // A "snack-size" slice is listed too, a third of the usual one.
      const usualSlice = portions.find(
        (p) => p.label === 'medium or regular slice',
      );
      if (usualSlice && !/\b(thin|thick|small|large)\b/i.test(line.text))
        return inUnit(usualSlice.label);
    }
    // falls through
    case IngredientUnit.Clove:
    case IngredientUnit.Stick:
    case IngredientUnit.Stalk:
    case IngredientUnit.Can:
    case IngredientUnit.Block: {
      // A stalk of green onion is one of them.
      const portion =
        labelled(unit) ??
        (unit === IngredientUnit.Stalk && name === 'Green onions'
          ? countedPortion(portions, name, line.size)
          : undefined);
      return portion ? inUnit(portion.label) : null;
    }
    case IngredientUnit.Pinch: {
      const portion = labelled(unit);
      if (portion) return inUnit(portion.label);
      const spoon = labelled(IngredientUnit.Tsp);
      return spoon
        ? inUnit(spoon.label, quantity * UsualWeights.PINCH_TSP)
        : null;
    }
    case IngredientUnit.FlOz:
      if (labelled(VolumeUnit.FlOz)) return inUnit(VolumeUnit.FlOz);
    // falls through: a food without fl oz is weighed by its density, as ml are
    case IngredientUnit.Ml:
    case IngredientUnit.Litre: {
      const perUnit = {
        [IngredientUnit.FlOz]: Volumes.ML_PER_FL_OZ,
        [IngredientUnit.Ml]: 1,
        [IngredientUnit.Litre]: 1000,
      };
      const ml = quantity * perUnit[unit];
      if (labelled(VolumeUnit.Ml)) return inUnit(VolumeUnit.Ml, ml);
      const density = knownDensity(portions);
      return density === null ? null : inUnit(null, ml * density);
    }
    case IngredientUnit.Cup:
    case IngredientUnit.Tbsp:
    case IngredientUnit.Tsp: {
      const portion = labelled(unit);
      if (portion) return inUnit(portion.label);
      const density = knownDensity(portions);
      if (density !== null)
        return inUnit(null, quantity * density * Volumes.HOUSEHOLD_ML[unit]);
      const cup = usual ? usualCupGrams(name, line.text) : undefined;
      const share = { cup: 1, tbsp: 1 / 16, tsp: 1 / 48 }[unit];
      return cup ? inUnit(null, quantity * cup * share) : null;
    }
    case null: {
      // The list's potato and cucumber are full-sized ones.
      // Nor can it count a small kind, or a yolk added to whole eggs.
      if (MatchingRules.UNCOUNTABLE.test(line.text)) return null;
      const part = /^(Basil|Cilantro|Parsley)$/.test(name)
        ? /\b(leaf|leaves|sprigs?)\b/i.exec(line.text)?.[1]
        : undefined;
      const portion = part
        ? labelled(/^l/i.test(part) ? 'leaf' : 'sprig')
        : countedPortion(portions, name, line.size);
      // A sheet of pastry is not the one small pastry the list counts.
      if (/\bsheets?\b/i.test(line.text) && !portion?.label.includes('sheet'))
        return null;
      if (portion) return inUnit(portion.label);
      const piece = usual ? UsualWeights.PIECE_GRAMS[name] : undefined;
      return piece ? inUnit(null, quantity * piece) : null;
    }
  }
}
