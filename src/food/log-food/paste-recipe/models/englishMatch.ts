import {
  buildCommonIndex,
  type CommonFood,
} from '@/domain/common-foods/models/commonFoods';
import { Units } from '@shared/utils/units';
import { matchIngredients } from './matchIngredient';
import { readRecipe } from './recipeText';

export const foods =
  require('@/domain/common-foods/commonFoods.json') as CommonFood[];
export const index = buildCommonIndex(foods);

export const match = (text: string, showTiers = true) =>
  matchIngredients(readRecipe(text).lines, index, {
    units: Units.Imperial,
    showTiers,
  });

export const first = (text: string) => match(text, false).items[0];

/** The first item, and the name of it or of the food offered instead. */
export const found = (text: string) => {
  const { items, unread } = match(text, false);
  return { item: items[0], name: (items[0] ?? unread[0]?.result)?.name };
};
