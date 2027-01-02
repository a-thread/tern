import type { Measure } from '@/domain/food/models/measure';
import type { Portion } from '@/domain/food/sources/searchResult';
import type { IngredientLine } from './ingredientLine';

/** A line's amount, and what one food offers to count it in. */
export type AmountToMeasure = {
  line: IngredientLine;
  quantity: number;
  /** The food's English name. */
  name: string;
  portions: Portion[];
  /** Whether a usual weight may stand in for a portion the food lacks. */
  usual: boolean;
  inUnit: (unit: string | null, quantity?: number) => Measure;
};
