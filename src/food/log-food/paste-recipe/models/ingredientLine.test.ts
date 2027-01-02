import {
  IngredientSize,
  IngredientUnit,
  parseIngredientLine,
  spreadEach,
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

it.each([
  ['1 lb 4 oz potatoes', 20, IngredientUnit.Ounce, 'potatoes'],
  ['2 lbs. 8 oz. beef chuck', 40, IngredientUnit.Ounce, 'beef chuck'],
  ['1 pound plus 4 ounces potatoes', 20, IngredientUnit.Ounce, 'potatoes'],
  ['2 or 3 carrots', 2.5, null, 'carrots'],
  ['2 ou 3 cenouras', 2.5, null, 'cenouras'],
  ['1/2 a lemon', 0.5, null, 'lemon'],
  ['1/4 of an onion', 0.25, null, 'onion'],
  ['.5 cup sugar', 0.5, IngredientUnit.Cup, 'sugar'],
  ['1/ 2 cup sugar', 0.5, IngredientUnit.Cup, 'sugar'],
  ['1 / 2 cup sugar', 0.5, IngredientUnit.Cup, 'sugar'],
  [
    'Two 14.5-ounce cans chicken broth',
    29,
    IngredientUnit.Ounce,
    'chicken broth',
  ],
  ['one 15-ounce can pumpkin', 15, IngredientUnit.Ounce, 'pumpkin'],
  ['1 bag (10 oz) frozen spinach', 10, IngredientUnit.Ounce, 'frozen spinach'],
  ['450 g / 1 lb ground beef', 450, IngredientUnit.Gram, 'ground beef'],
  ['up to 1 cup water', 1, IngredientUnit.Cup, 'water'],
])('reads the amount in "%s"', (text, quantity, unit, food) => {
  expect(parseIngredientLine(text)).toMatchObject({ quantity, unit, food });
});

it.each([
  ['a ½ cup milk', 0.5, IngredientUnit.Cup, 'milk'],
  ['a 1/2 cup milk', 0.5, IngredientUnit.Cup, 'milk'],
  [
    '2 cloves or 1 teaspoon minced garlic',
    2,
    IngredientUnit.Clove,
    'minced garlic',
  ],
  ['1 tube (16 oz) polenta', 16, IngredientUnit.Ounce, 'polenta'],
  ['1 log (4 oz) goat cheese', 4, IngredientUnit.Ounce, 'goat cheese'],
])('finds the food and amount in "%s"', (text, quantity, unit, food) => {
  expect(parseIngredientLine(text)).toMatchObject({ quantity, unit, food });
});

it.each([
  ['1 cup or so milk', 1, IngredientUnit.Cup, 'milk'],
  ['2 tbsp or more olive oil', 2, IngredientUnit.Tbsp, 'olive oil'],
])('looks past a hedge in "%s"', (text, quantity, unit, food) => {
  expect(parseIngredientLine(text)).toMatchObject({ quantity, unit, food });
});

it('gives each food after "each" its own line', () => {
  expect(spreadEach('1 tsp each cumin, paprika and salt')).toEqual([
    '1 tsp cumin',
    '1 tsp paprika',
    '1 tsp salt',
  ]);
  expect(spreadEach('2 cups flour')).toEqual(['2 cups flour']);
});
