import {
  buildCommonIndex,
  inLanguage,
  type CommonFood,
} from '@/domain/common-foods/models/commonFoods';
import { LineProblem } from '@/domain/saved-meals/models/mealDraft';
import { Units } from '@shared/utils/units';
import { matchIngredients } from './matchIngredient';
import { readRecipe } from './recipeText';

const foods = require('@/domain/common-foods/commonFoods.json') as CommonFood[];
const index = buildCommonIndex(foods);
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

describe('regressions from review', () => {
  it.each([
    ['1/2 tsp pepper', 'Black pepper'],
    ['1 stick butter', 'Butter'],
    ['8 fl oz milk', 'Milk'],
    ['200 g penne', 'Pasta'],
    ['1 green pepper', 'Peppers'],
    ['1 cup unsalted butter', 'Butter'],
    ['2 garlic cloves, crushed', 'Garlic'],
    ['2 x 400g tins chopped tomatoes', 'Tomatoes'],
    ['2 tbsp tomato paste', 'Tomato paste'],
    ['1 tsp ground cumin', 'Cumin'],
    ['3/4 cup granulated sugar', 'Sugar'],
  ])('reads "%s" as %s', (text, name) => {
    expect(match(text).items.map((i) => i.name)).toEqual([name]);
  });

  it('keeps the words to search for when nothing is found', () => {
    expect(match('2 cups xanthan crumbles').unread[0].query).toBe(
      'xanthan crumbles',
    );
  });

  it('measures the cup the line describes', () => {
    const [walnuts] = match('1/2 cup chopped walnuts').items;
    expect(walnuts.measure?.unit).toBe('cup, chopped');
  });

  it('opens a line that needs a type on the amount that was read', () => {
    const [soy] = match('2 tbsp soy sauce').unread;
    expect(soy.result?.last).toEqual({ unit: 'tbsp', quantity: 2 });
  });

  it('counts foods in a translated list', () => {
    const es = buildCommonIndex(
      inLanguage(foods, require('@shared/i18n/es/commonFoodNames.json')),
    );
    const { items } = matchIngredients(
      readRecipe('2 huevos\n1 cebolla').lines,
      es,
      { units: Units.Imperial, showTiers: true },
    );
    expect(items.map((i) => i.measure?.unit)).toEqual([
      'large egg',
      'medium onion',
    ]);
  });
});

describe('lines from real recipes', () => {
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

  it.each([
    [
      '1 (12- to 18-ounce) package shelf-stable potato gnocchi',
      'Gnocchi',
      LineProblem.NoAmount,
    ],
    [
      '1 pound hot or sweet Italian sausage, casings removed',
      'Italian sausage',
      LineProblem.NoType,
    ],
    ['Salt and pepper', 'Salt', LineProblem.NoAmount],
  ])('asks about "%s"', (text, name, reason) => {
    const { unread } = match(text);
    expect(unread.map((u) => [u.result?.name, u.reason])).toEqual([
      [name, reason],
    ]);
  });
});

describe('foods that must not be swapped for another', () => {
  it.each([
    ['1 cup white sugar', 'Sugar', 'cup'],
    ['1 cup crushed tomatoes', 'Diced tomatoes', 'cup'],
    ['1 cup quinoa', 'Quinoa', 'cup'],
  ])('reads "%s" as %s', (text, name, unit) => {
    const { items } = match(text, false);
    expect(items.map((i) => [i.name, i.measure!.unit])).toEqual([[name, unit]]);
  });

  it('says tomato sauce was not found rather than offering chili sauce', () => {
    const { items, unread } = match('1 cup tomato sauce', false);
    expect(items).toEqual([]);
    expect(unread.map((u) => u.reason)).toEqual([LineProblem.NoMatch]);
  });
});

describe('everyday names the list files under another', () => {
  it.each([
    ['1 tsp kosher salt', 'Salt'],
    ['1 tsp sea salt', 'Salt'],
    ['1 cup bread flour', 'Flour'],
    ['1 cup self-rising flour', 'Flour'],
    ['1 cup icing sugar', 'Sugar'],
    ['1 cup caster sugar', 'Sugar'],
    ['1 cup heavy whipping cream', 'Cream'],
    ['1 tsp smoked paprika', 'Spices'],
    ['1 tbsp apple cider vinegar', 'Vinegar'],
    ['1 tbsp white vinegar', 'Vinegar'],
    ['1 tsp hot sauce', 'Hot pepper sauce'],
    ['2 sweet potatoes', 'Sweet potato'],
    ['2 zucchini', 'Zucchini'],
  ])('reads "%s" as %s', (text, name) => {
    const { items, unread } = match(text, false);
    expect(unread).toEqual([]);
    expect(items.map((i) => i.name)).toEqual([name]);
  });

  it('counts coconut milk as the canned kind, not the drink', () => {
    const { items } = match('1 cup coconut milk', false);
    expect(items[0].calories).toBeGreaterThan(400);
  });

  it.each(['2 green onions', '2 scallions', '1 tsp ground coriander'])(
    'says "%s" was not found rather than swapping it',
    (text) => {
      const { items, unread } = match(text, false);
      expect(items).toEqual([]);
      expect(unread.map((u) => u.reason)).toEqual([LineProblem.NoMatch]);
    },
  );

  it.each(['2 jalapeños', '2 burger buns'])(
    'never offers a different dish for "%s"',
    (text) => {
      const { items, unread } = match(text, false);
      const name = items[0]?.name ?? unread[0].result?.name;
      expect(name).toBe(text.includes('bun') ? 'Roll' : 'Peppers');
    },
  );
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

describe('second review', () => {
  const one = (text: string) => match(text, false);

  it.each([
    ['1 cup lentils', 600],
    ['1 cup quinoa', 550],
    ['200 g de quinoa', 650],
    ['1 taza de leche de coco', 400],
  ])('counts "%s" in full', (text, atLeast) => {
    expect(one(text).items[0].calories).toBeGreaterThan(atLeast);
  });

  it.each([
    '1/2 tsp ground ginger tea-free blend',
    '1 tbsp poppy seeds',
    '1 cup ice',
    '1 cup frozen mixed vegetables',
    '1 butternut squash',
    '1 cup dried apricots',
    '1 cup dried cranberries',
    '1 taza de salsa de tomate',
    '1 cdta de pimentón dulce',
    '2 cebollas verdes',
    '1 taza de tomate frito',
    '1 taza de pan rallado',
    '2 colheres de sopa de chocolate em pó',
    '1/2 cup chopped green onions',
  ])('adds nothing for "%s" rather than another food', (text) => {
    expect(one(text).items).toEqual([]);
  });

  it('asks about bacon instead of using turkey bacon', () => {
    const { items, unread } = one('8 oz bacon');
    expect(items).toEqual([]);
    expect(unread[0].reason).toBe(LineProblem.OnlyCooked);
  });

  it.each([
    ['8 oz shells', 'Pasta'],
    ['1 cup cake flour', 'Flour'],
    ['1 lb crab meat', 'Crab'],
    ['250 g self-raising flour', 'Flour'],
    ['4 garlic cloves minced', 'Garlic'],
    ['1 tsp salt plus more to taste', 'Salt'],
    ['1 tsp fine sea salt', 'Salt'],
    ['1 tsp pure vanilla extract', 'Vanilla extract'],
    ['1 cup dark brown sugar', 'Sugar'],
    ['1 cup low-sodium chicken broth', 'Chicken broth'],
    ['1 c. sugar', 'Sugar'],
    ['2 T olive oil', 'Olive oil'],
    ['1 pint milk', 'Milk'],
    ['1 quart chicken broth', 'Chicken broth'],
    ['Two eggs', 'Egg'],
    ['☑ ⅝ cup sugar', 'Sugar'],
    ['1⁄2 cup sugar', 'Sugar'],
    ['1 15-oz can diced tomatoes', 'Diced tomatoes'],
  ])('reads "%s" as %s', (text, name) => {
    expect(one(text).items.map((i) => i.name)).toEqual([name]);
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

it('measures a squash by the weight in its brackets', () => {
  const { items } = match(
    '1 (3-pound) butternut squash, peeled, seeded, and cubed',
    false,
  );
  expect(items.map((i) => [i.name, Math.round(i.calories / 100)])).toEqual([
    ['Squash', 7],
  ]);
});

// The app searches a translated list, where names and details aren't English.
describe.each([
  [
    'es',
    require('@shared/i18n/es/commonFoodNames.json'),
    {
      lentils: '1 taza de lentejas',
      quinoa: '200 g de quinoa',
      coconut: '1 taza de leche de coco',
      bacon: '200 g de tocino',
    },
  ],
  [
    'pt',
    require('@shared/i18n/pt/commonFoodNames.json'),
    {
      lentils: '1 xícara de lentilhas',
      quinoa: '200 g de quinoa',
      coconut: '1 xícara de leite de coco',
      bacon: '200 g de bacon',
    },
  ],
])('in the %s list', (_, names, lines) => {
  const local = buildCommonIndex(inLanguage(foods, names));
  const read = (text: string) =>
    matchIngredients(readRecipe(text).lines, local, {
      units: Units.Imperial,
      showTiers: true,
    });

  it.each([
    ['lentils', 600],
    ['quinoa', 650],
    ['coconut', 400],
  ] as const)('counts %s in full', (food, atLeast) => {
    const { items, unread } = read(lines[food]);
    expect(unread).toEqual([]);
    expect(items[0].calories).toBeGreaterThan(atLeast);
  });

  it('asks about bacon instead of using turkey bacon', () => {
    expect(read(lines.bacon).unread[0].reason).toBe(LineProblem.OnlyCooked);
  });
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
    'Lemon juice',
  ]);
  expect(items[0].calories).toBeGreaterThan(600);
  expect(unread.map((u) => [u.result?.name ?? null, u.reason])).toEqual([
    [null, LineProblem.NoMatch],
    [null, LineProblem.NoMatch],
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
  expect(items.map((i) => i.name)).toEqual(['Pork', 'Onions', 'Lard']);
  expect(unread.map((u) => u.text)).toEqual(['25 dried guajillo peppers']);
});

it('asks how much of a skinless chicken breast the list only weighs', () => {
  const { unread } = match('2 boneless, skinless chicken breasts', false);
  expect(unread.map((u) => [u.result?.name, u.reason])).toEqual([
    ['Chicken breast', LineProblem.NoAmount],
  ]);
});

describe('blocks, pinches and look-alikes', () => {
  it.each(['1 block cream cheese', '1 (8 oz) block cream cheese'])(
    'finds the food in "%s"',
    (text) => {
      const { items, unread } = match(text, false);
      expect(items[0]?.name ?? unread[0].result?.name).toBe('Cream cheese');
    },
  );

  it('measures a pinch as a sixteenth of a teaspoon', () => {
    const { items } = match('1 pinch salt', false);
    expect(items.map((i) => [i.measure!.unit, i.measure!.quantity])).toEqual([
      ['tsp', 0.06],
    ]);
  });

  it.each([
    '1 pinch crushed red pepper',
    '1 cup fresh bread crumbs',
    '1/2 cup fresh breadcrumbs',
  ])('never counts "%s" as another food', (text) => {
    const { items, unread } = match(text, false);
    expect(items).toEqual([]);
    expect(unread.map((u) => u.reason)).toEqual([LineProblem.NoMatch]);
  });
});
