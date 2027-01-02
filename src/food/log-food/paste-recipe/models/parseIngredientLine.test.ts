import { IngredientSize, IngredientUnit } from './ingredientLine';
import { parseIngredientLine } from './parseIngredientLine';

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

it.each([
  ['2 cans tomatoes (14 oz each)', 28, IngredientUnit.Ounce, 'tomatoes'],
  ['1 and a half cups milk', 1.5, IngredientUnit.Cup, 'milk'],
  ['One and a half cups milk', 1.5, IngredientUnit.Cup, 'milk'],
  ['1 cup and a half milk', 1.5, IngredientUnit.Cup, 'milk'],
  ['1 xícara e meia de farinha', 1.5, IngredientUnit.Cup, 'farinha'],
  ['una taza y media de leche', 1.5, IngredientUnit.Cup, 'leche'],
  ['half a cup sugar', 0.5, IngredientUnit.Cup, 'sugar'],
  ['one half cup milk', 0.5, IngredientUnit.Cup, 'milk'],
  ['Half an onion', 0.5, null, 'onion'],
  ['media taza de leche', 0.5, IngredientUnit.Cup, 'leche'],
  ['meia xícara de leite', 0.5, IngredientUnit.Cup, 'leite'],
  ['a couple of eggs', 2, null, 'eggs'],
  ['a dozen eggs', 12, null, 'eggs'],
  ['2 dozen eggs', 24, null, 'eggs'],
  ['half a dozen eggs', 6, null, 'eggs'],
  ['seven eggs', 7, null, 'eggs'],
  ['a few sprigs thyme', null, null, 'thyme'],
  ['1 c flour', 1, IngredientUnit.Cup, 'flour'],
  ['2 lt leche', 2, IngredientUnit.Litre, 'leche'],
  ['3 cloves', 3, null, 'cloves'],
  ['zest and juice of 1 lime', 1, null, 'lime juice'],
  ['Juice and zest of 1/2 lemon', 0.5, null, 'lemon juice'],
])('reads words for an amount in "%s"', (text, quantity, unit, food) => {
  expect(parseIngredientLine(text)).toMatchObject({ quantity, unit, food });
});

it.each(['half and half', 'five-spice powder'])(
  'leaves the name "%s" alone',
  (text) => {
    expect(parseIngredientLine(text)).toMatchObject({
      quantity: null,
      food: text,
    });
  },
);

it.each([
  ['Two-inch piece ginger', 2, null, 'ginger'],
  ['Three-pound chuck roast', 3, IngredientUnit.Pound, 'chuck roast'],
  ['1 qt chicken stock', 4, IngredientUnit.Cup, 'chicken stock'],
  ['2 qts. water', 8, IngredientUnit.Cup, 'water'],
  ['1 pt cherry tomatoes', 2, IngredientUnit.Cup, 'cherry tomatoes'],
  ['1/2 gallon water', 8, IngredientUnit.Cup, 'water'],
  ['2 dl milk', 200, IngredientUnit.Ml, 'milk'],
  ['1/2 dozen eggs', 6, null, 'eggs'],
  ['1 1/2 dozen eggs', 18, null, 'eggs'],
  ['½ dozen eggs', 6, null, 'eggs'],
  ['1 lemon, zest and juice', 1, null, 'lemon juice'],
])('reads "%s" in full', (text, quantity, unit, food) => {
  expect(parseIngredientLine(text)).toMatchObject({ quantity, unit, food });
});

it.each([
  ['1-2 qt water', 6, IngredientUnit.Cup, 'water'],
  ['1 to 2 pints strawberries', 3, IngredientUnit.Cup, 'strawberries'],
  ['2-3 dl cream', 250, IngredientUnit.Ml, 'cream'],
  ['1-2 dozen oysters', 18, null, 'oysters'],
  ['2 teaspoons plus 1 tablespoon olive oil', 1.667, 'tbsp', 'olive oil'],
  ['1 cup minus 2 tbsp flour', null, IngredientUnit.Cup, 'flour'],
  ['1 heaped tablespoonful honey', 1, IngredientUnit.Tbsp, 'honey'],
  ['2 cupfuls rice', 2, IngredientUnit.Cup, 'rice'],
  ['250 cc milk', 250, IngredientUnit.Ml, 'milk'],
  ['2 handfuls spinach', null, null, 'spinach'],
  ['1 envelope taco seasoning', null, null, 'taco seasoning'],
  ['2 \u00bd-inch thick pork chops', 2, null, 'pork chops'],
  ['1 kg 200 g flour', 1200, IngredientUnit.Gram, 'flour'],
])('measures "%s"', (text, quantity, unit, food) => {
  expect(parseIngredientLine(text)).toMatchObject({ quantity, unit, food });
});

describe('parseIngredientLine', () => {
  it.each([
    ['2 eggs', 2, null, 'eggs'],
    ['- 1 1/2 cups flour', 1.5, IngredientUnit.Cup, 'flour'],
    ['½ tsp. salt', 0.5, IngredientUnit.Tsp, 'salt'],
    ['200g chicken breast, diced', 200, IngredientUnit.Gram, 'chicken breast'],
    ['1,5 l de leche', 1.5, IngredientUnit.Litre, 'leche'],
    ['2 colheres de sopa de azeite', 2, IngredientUnit.Tbsp, 'azeite'],
    ['3 lemons', 3, null, 'lemons'],
    ['2 (14 oz) cans tomatoes', 28, IngredientUnit.Ounce, 'tomatoes'],
    ['2-3 carrots', 2.5, null, 'carrots'],
    ['salt to taste', null, null, 'salt'],
  ])('reads %s', (line, quantity, unit, food) => {
    expect(parseIngredientLine(line)).toMatchObject({ quantity, unit, food });
  });

  it('takes the size out of the food', () => {
    expect(parseIngredientLine('1 large onion')).toMatchObject({
      size: IngredientSize.Large,
      food: 'onion',
    });
  });
});

describe('amounts', () => {
  it.each([
    ['1.500 kg flour', 1.5],
    ['1.125 lb butter', 1.125],
    ['1.500 g flour', 1500],
    ['1,000 ml milk', 1000],
  ])('reads "%s"', (line, quantity) => {
    expect(parseIngredientLine(line).quantity).toBe(quantity);
  });

  it.each([
    ['2 colheres (sopa) de azeite', IngredientUnit.Tbsp, 'azeite'],
    ['1 colher (chá) de sal', IngredientUnit.Tsp, 'sal'],
  ])('reads the bracketed spoon in "%s"', (line, unit, food) => {
    expect(parseIngredientLine(line)).toMatchObject({ unit, food });
  });
});
