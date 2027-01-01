import {
  buildCommonIndex,
  type CommonFood,
} from '@/domain/common-foods/models/commonFoods';
import { LineProblem } from '@/domain/saved-meals/models/mealDraft';
import { Units } from '@shared/utils/units';
import { matchIngredients } from './matchIngredient';
import { readRecipe } from './recipeText';

const index = buildCommonIndex(
  require('@/domain/common-foods/commonFoods.json') as CommonFood[],
);
const match = (text: string, showTiers = true) =>
  matchIngredients(readRecipe(text).lines, index, {
    units: Units.Imperial,
    showTiers,
  });

describe('matchIngredients', () => {
  it('reads everyday ingredients into measured foods', () => {
    const { items, unread } = match(
      '2 eggs\n1 cup milk\n1 tbsp olive oil\n100 g lentils\n2 carrots',
    );
    expect(unread).toEqual([]);
    expect(items.map((i) => [i.measure!.quantity, i.measure!.unit])).toEqual([
      [2, 'large egg'],
      [1, 'cup'],
      [1, 'tbsp'],
      [100, null],
      [2, 'medium carrot'],
    ]);
    expect(items[0].pastedLine).toBe('2 eggs');
    expect(items[0].calories).toBeGreaterThan(100);
  });

  it('never counts part of a food, or a dry food as cooked', () => {
    const { items, unread } = match('2 chicken breasts\n200 g rice noodles');
    expect(items.map((i) => i.measure!.unit)).toEqual(['breast']);
    expect(unread.map((u) => u.reason)).toEqual([LineProblem.OnlyCooked]);
  });

  it('counts pantry staples by their dry weight', () => {
    const { items, unread } = match(
      '2 cups all-purpose flour\n1 cup rice\n200 g spaghetti\n1 (14 oz) can diced tomatoes',
    );
    expect(unread).toEqual([]);
    expect(items.map((i) => i.name)).toEqual([
      'Flour',
      'Rice',
      'Spaghetti',
      'Diced tomatoes',
    ]);
    expect(items[2].calories).toBeGreaterThan(700);
  });

  it('leaves out what it cannot match or measure, and says why', () => {
    const { items, unread } = match('salt to taste\n1 cup zzzz');
    expect(items).toEqual([]);
    expect(unread.map((u) => u.reason)).toEqual([
      LineProblem.NoAmount,
      LineProblem.NoMatch,
    ]);
  });
});
