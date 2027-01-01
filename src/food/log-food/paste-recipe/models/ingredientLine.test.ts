import {
  IngredientSize,
  IngredientUnit,
  parseIngredientLine,
} from './ingredientLine';

it.each([
  ['2 large cloves garlic', 2, IngredientUnit.Clove, 'garlic'],
  ['1 can (14 oz) diced tomatoes', 14, IngredientUnit.Ounce, 'diced tomatoes'],
  ['8 fl oz milk', 8, IngredientUnit.FlOz, 'milk'],
  ['1-1/2 cups flour', 1.5, IngredientUnit.Cup, 'flour'],
  ['1 and 1/2 cups flour', 1.5, IngredientUnit.Cup, 'flour'],
  ['1 heaping tbsp honey', 1, IngredientUnit.Tbsp, 'honey'],
  ['3 stalks celery', 3, IngredientUnit.Stalk, 'celery'],
  ['1.000 g de arroz', 1000, IngredientUnit.Gram, 'arroz'],
  ['200g/7oz flour', 200, IngredientUnit.Gram, 'flour'],
  ['a pinch of salt', 1, IngredientUnit.Pinch, 'salt'],
  ['1 x large egg', 1, null, 'egg'],
  ['1 cup milk or water', 1, IngredientUnit.Cup, 'milk'],
  ['0.125 tsp salt', 0.125, IngredientUnit.Tsp, 'salt'],
])('reads "%s"', (text, quantity, unit, food) => {
  expect(parseIngredientLine(text)).toMatchObject({ quantity, unit, food });
});

it('leaves a number that is part of a name alone', () => {
  expect(parseIngredientLine('15-minute pasta')).toMatchObject({
    quantity: null,
    food: '15-minute pasta',
  });
});

it('looks past a comma that only follows a describing word', () => {
  expect(
    parseIngredientLine('2 large boneless, skinless chicken breasts, halved'),
  ).toMatchObject({
    size: IngredientSize.Large,
    food: 'skinless chicken breasts',
  });
});
