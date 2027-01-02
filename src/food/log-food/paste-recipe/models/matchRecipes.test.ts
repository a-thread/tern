import { LineProblem } from '@/domain/saved-meals/models/mealDraft';
import { Units } from '@shared/utils/units';
import { index, match } from './englishMatch';
import { matchIngredients } from './matchIngredient';
import { readRecipe } from './recipeText';

describe('lines from whole recipes', () => {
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

  it.each([
    [
      '3 tablespoons extra-virgin olive oil, plus more as needed',
      'Olive oil',
      3,
    ],
    ['2 cups/10 ounces frozen peas (no need to thaw)', 'Peas', 2],
    ['1 tablespoon Dijon mustard', 'Mustard', 1],
    [
      '1/2 cup/1 ounce grated Parmesan, plus more for serving',
      'Parmesan cheese',
      0.5,
    ],
    ['1/2 cup torn dill, mint or basil leaves', 'Dill weed', 0.5],
    ['5 cups fresh apples, sliced', 'Apple', 5],
    ['1/3 cup old fashioned oats', 'Oats', 0.33],
    ['2/3 cup packed brown sugar', 'Sugar', 0.67],
    ['1/4 cup (1/2 stick) butter, melted', 'Butter', 0.25],
  ])('adds "%s"', (text, name, quantity) => {
    const { items, unread } = match(text, false);
    expect(unread).toEqual([]);
    expect(items.map((i) => [i.name, i.measure!.quantity])).toEqual([
      [name, quantity],
    ]);
  });

  it('drops no ingredient for sitting at the top of the text', () => {
    for (const text of [
      'Olive oil\n\n2 eggs',
      'Cooking spray\nFor the sauce:\n2 eggs',
    ])
      expect(readRecipe(text).lines).toHaveLength(2);
  });

  it('reads past the tabs a page copies before the ingredients', () => {
    const recipe = readRecipe(
      'Ingredients\nInstructions\nNotes\nIngredients\n2 eggs',
    );
    expect(recipe.lines.map((l) => l.text)).toContain('2 eggs');
  });
});

it('reads a baba ganoush copied from a website, links and checkboxes and all', () => {
  const recipe = readRecipe(
    [
      'Baba Ganoush Recipe',
      'serves 8',
      '',
      '2 Italian eggplants or small globe eggplants',
      '▢ 1/4 cup tahini paste I used Soom tahini',
      '▢ 1 lemon, juice of',
      '▢ 1 garlic clove, minced',
      '▢ 1 tablespoon [plain Greek yogurt,](https://example.com/yogurt) optional',
      '▢ Kosher salt and black pepper',
      '▢ 1 teaspoon [sumac](https://example.com/sumac)',
      '▢ 3/4 teaspoon [Aleppo pepper or red pepper flakes,](https://example.com/a) optional',
      '▢ [Extra virgin olive oil](https://example.com/oil)',
      '▢ Toasted pine nuts for garnish, optional',
      '▢ fresh minced parsley for garnish, optional',
    ].join('\n'),
  );
  const { items, unread } = matchIngredients(recipe.lines, index, {
    units: Units.Imperial,
    showTiers: false,
  });
  expect(recipe.name).toBe('Baba Ganoush');
  expect(items.map((i) => i.name)).toEqual([
    'Eggplant',
    'Tahini',
    'Lemon',
    'Garlic',
    'Greek yogurt',
  ]);
  expect(items[4].measure!.quantity).toBe(15);
  expect(unread.map((u) => [u.result?.name ?? null, u.reason])).toEqual([
    ['Salt', LineProblem.NoAmount],
    [null, LineProblem.NoMatch],
    [null, LineProblem.NoMatch],
    ['Olive oil', LineProblem.NoAmount],
    ['Pine nuts', LineProblem.NoAmount],
    ['Parsley', LineProblem.NoAmount],
  ]);
});

it('reads a biscuit recipe that says "serving 6"', () => {
  const recipe = readRecipe(
    [
      'Homemade Biscuits',
      'serving 6',
      '',
      '2 cups [all-purpose flour](https://example.com/a), (250g)',
      '▢ 1 Tablespoon baking powder',
      '▢ 1 Tablespoon granulated sugar',
      '▢ 1 teaspoon salt',
      '▢ 6 Tablespoons [unsalted butter](https://example.com/a), very cold (85g), unsalted European butter is ideal, but not required',
      '▢ ¾ cup whole milk¹, (177ml) buttermilk or 2% milk will also work',
    ].join('\n'),
  );
  const { items, unread } = matchIngredients(recipe.lines, index, {
    units: Units.Imperial,
    showTiers: false,
  });
  expect([recipe.name, recipe.servings]).toEqual(['Homemade Biscuits', 6]);
  expect(unread).toEqual([]);
  expect(items.map((i) => i.name)).toEqual([
    'Flour',
    'Baking powder',
    'Sugar',
    'Salt',
    'Butter',
    'Whole milk',
  ]);
});

it('reads a vegan lasagna, jars, asides and "8 large servings" included', () => {
  const recipe = readRecipe(
    [
      'The Best Vegan Lasagna',
      ' 8 large servings',
      '',
      '1 cup dried red lentils',
      '▢ (2) 25-ounce jars marinara sauce',
      '▢ 1 cup raw cashews',
      '▢ 14.5 ounce firm tofu patted dry',
      '▢ 1/2 cup nutritional yeast',
      '▢ 3 tablespoons fresh lemon juice from about 2 lemons',
      '▢ 1 box lasagna noodles (about 12 noodles) regular, gluten free or whole grain',
    ].join('\n'),
  );
  const { items, unread } = matchIngredients(recipe.lines, index, {
    units: Units.Imperial,
    showTiers: false,
  });
  expect([recipe.name, recipe.servings]).toEqual(['The Best Vegan Lasagna', 8]);
  expect(items.map((i) => i.name)).toEqual([
    'Lentils',
    'Spaghetti sauce',
    'Cashews',
    'Tofu',
    'Nutritional yeast',
    'Lemon juice',
  ]);
  expect(items[0].calories).toBeGreaterThan(600);
  expect(unread.map((u) => [u.result?.name ?? null, u.reason])).toEqual([
    ['Pasta', LineProblem.NoAmount],
  ]);
});

it('reads tamales with section headings and cuts written after the food', () => {
  const recipe = readRecipe(
    [
      'Red Chile Pork Tamales (Tamales de Puerco)',
      'servings',
      '45',
      '',
      'Ingredients',
      'For the meat',
      '',
      '* 5 pounds pork butt cut up into pieces',
      '* 1 white onion quartered',
      '',
      'For the sauce',
      '* 25 dried guajillo peppers',
      'Para la masa',
      '* 2 cups of lard',
    ].join('\n'),
  );
  const { items, unread } = matchIngredients(recipe.lines, index, {
    units: Units.Imperial,
    showTiers: false,
  });
  expect(recipe.servings).toBe(45);
  expect(items.map((i) => i.name)).toEqual([
    'Pork',
    'Onions',
    'Dried chile',
    'Lard',
  ]);
  expect(unread.map((u) => u.text)).toEqual([]);
});
