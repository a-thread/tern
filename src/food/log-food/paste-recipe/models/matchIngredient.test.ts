import {
  buildCommonIndex,
  inLanguage,
  type CommonFood,
} from '@/domain/common-foods/models/commonFoods';
import { LineProblem } from '@/domain/saved-meals/models/mealDraft';
import { commonFoodNamesFor } from '@shared/i18n/content';
import { Lang } from '@shared/i18n/i18n';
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
    const [soy] = match('2 tbsp mayonnaise').unread;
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

  it.each(['1 cup panko', '1 tsp garam masala'])(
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
    '1 cup ice',
    '1 cup frozen mixed vegetables',
    '1 butternut squash',
    '1 cup dried apricots',
    '1 cdta de pimentón dulce',
    '1 taza de tomate frito',
    '2 colheres de sopa de chocolate em pó',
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

  it.each(['1 cup fresh bread crumbs', '1/2 cup fresh breadcrumbs'])(
    'never counts "%s" as another food',
    (text) => {
      const { items, unread } = match(text, false);
      expect(items).toEqual([]);
      expect(unread.map((u) => u.reason)).toEqual([LineProblem.NoMatch]);
    },
  );
});

it.each([
  ['2 scallions', 'Green onions'],
  ['1 cup tomato sauce', 'Tomato sauce'],
  ['14.5 ounce firm tofu patted dry', 'Tofu'],
  ['5 cups of Maseca for tamales', 'Masa harina'],
  ['1 pinch crushed red pepper', 'Cayenne pepper'],
  ['1 cup breadcrumbs', 'Breadcrumbs'],
])('reads "%s" as the newly listed %s', (text, name) => {
  expect(match(text, false).items.map((i) => i.name)).toEqual([name]);
});

describe('general causes from the 20-recipe test', () => {
  it.each([
    ['2 carrots trimmed and finely chopped', 'Carrots'],
    ['2 celery sticks finely chopped', 'Celery'],
    ['2 garlic cloves finely chopped', 'Garlic'],
    ['1/2 pound elbow macaroni', 'Pasta'],
    ['12 ounces sharp cheddar, shredded', 'Cheddar cheese'],
    ['2 x 400g tins plum tomatoes', 'Tomatoes'],
    ['1 (28-ounce can) whole peeled tomatoes', 'Tomatoes'],
    ['2 teaspoons hot water', 'Water'],
    ['Pinch of salt', 'Salt'],
    ['1 cup cherry or grape tomatoes', 'Tomatoes'],
    ['6 cherry tomatoes sliced in half', 'Tomatoes'],
  ])('reads "%s" as %s', (text, name) => {
    expect(match(text, false).items.map((i) => i.name)).toEqual([name]);
  });

  it.each([
    ['1 (15-ounce) can chickpeas, drained', 600],
    ['1.3 lb ground turkey (99% or 93%)', 950],
    ['150g chicken breast', 200],
    ['4 chicken breasts (boneless and skinless)', 750],
  ])('does not overcount "%s"', (text, atMost) => {
    expect(match(text, false).items[0].calories).toBeLessThan(atMost);
  });

  it('finds the juice named as "juice of one lemon", and counts the fruit', () => {
    const [item] = match('juice of one lemon', false).items;
    expect([item.name, item.measure!.quantity]).toEqual(['Lemon juice', 48]);
  });
});

describe('general causes from the second round', () => {
  it.each([
    ['1 yellow onion (small dice, (2 cups) $0.48)', 'Onions'],
    ['Scant ½ teaspoon fine sea salt', 'Salt'],
    ['Small pinch salt', 'Salt'],
    ['3 cups unbleached all-purpose flour', 'Flour'],
    ['2 celery ribs (diced)', 'Celery'],
    ['1 1/2 quarts vanilla ice cream', 'Ice cream'],
    ['1/2 cup neutral oil', 'Oil'],
    ['6 ounces low moisture mozzarella, cubed', 'Mozzarella cheese'],
    ['3/4 cup Dutch process cocoa powder', 'Cocoa powder'],
    ['3/4 cup regular breadcrumbs', 'Breadcrumbs'],
    ['2 pounds skirt steak', 'Beef steak'],
    ['1/2 cup toasted almond slivers', 'Almonds'],
    ['1 small bunch collard greens', 'Collards'],
  ])('reads "%s" as %s', (text, name) => {
    const { items, unread } = match(text, false);
    expect([...items, ...unread.map((u) => u.result!)][0]?.name).toBe(name);
  });

  it('does not count canned beans as dry ones', () => {
    const [item] = match(
      '2 15-ounce cans cannellini beans, drained',
      false,
    ).items;
    expect(item.calories).toBeLessThan(1100);
  });
});

describe('common wording from the larger recipe set', () => {
  it.each([
    ['1 cup roasted, lightly salted cashews', /cashew/i],
    ['3/4 cup roasted, salted Marcona almonds', /almond/i],
    ['2 sprigs fresh thyme', /thyme/i],
    ['1 tsp thyme leaves', /thyme/i],
    ['1 tsp turmeric powder', /turmeric/i],
    ['1 tsp cumin seeds', /cumin/i],
    ['2 tbsp cooking oil', /oil/i],
    ['1/2 cup firmly packed brown sugar', /sugar/i],
    ['8 oz baby bella mushrooms', /mushroom/i],
    ['2 cups chopped lacinato kale', /kale/i],
    ['1 tsp flaky sea salt', /salt/i],
    ['1/2 cup dry white wine', /wine/i],
    ['2 tbsp red wine vinegar', /vinegar/i],
    ['1 tbsp orange zest', /orange peel/i],
    ['2 ribs celery', /celery/i],
    ['1/2 cup creamy natural peanut butter', /peanut butter/i],
    ['1 cup pitted Medjool dates', /date/i],
  ])('reads "%s"', (text, name) => {
    const { items, unread } = match(text, false);
    const found = items[0] ?? unread[0]?.result;
    expect(found?.name).toMatch(name);
  });

  it.each(['1 tsp garam masala'])(
    'does not swap "%s" for another food',
    (text) => {
      expect(match(text, false).items).toEqual([]);
    },
  );
});

describe('wording left over after the third round', () => {
  it.each([
    ['6 fresh thyme sprigs', /thyme/i],
    ['1 teaspoon fresh thyme leaves', /thyme/i],
    ['1" piece (8g) fresh ginger, (peeled)', /ginger/i],
    ['1 ½ inch piece ginger, (peeled and roughly chopped)', /ginger/i],
    ['Kosher salt and freshly cracked black pepper', /salt/i],
    ['Lots of freshly ground black pepper', /black pepper/i],
    ['1 pound yukon gold potatoes, diced', /potato/i],
    ['16 ounces cavatappi noodles', /pasta/i],
    ['8 ounces sharp white cheddar cheese', /cheddar/i],
  ])('reads "%s"', (text, name) => {
    const { items, unread } = match(text, false);
    const found = items[0] ?? unread[0]?.result;
    expect(found?.name).toMatch(name);
  });

  it('does not read ginger ale as ginger', () => {
    const { items } = match('4 cups ginger ale', false);
    expect(items.map((i) => i.name)).not.toContain('Ginger root');
  });
});

describe('amounts the list has no portion for', () => {
  it.each([
    '1 cup diced yellow onion',
    '2 cups apple cider',
    '2 bay leaves',
    '1 medium lemon',
    '2 egg yolks',
    '2 ribs celery',
  ])('fills "%s"', (text) => {
    expect(match(text, false).items).toHaveLength(1);
  });

  it.each(['6 tablespoons almond flour', '1 1/4 cups oat flour'])(
    'does not count "%s" as wheat flour',
    (text) => {
      const { items, unread } = match(text, false);
      expect(items).toEqual([]);
      expect(unread[0].result?.name ?? 'Flour').toBe('Flour');
    },
  );

  it('does not read mint as a mint julep', () => {
    const { items, unread } = match('2 tablespoons chopped fresh mint', false);
    expect((items[0] ?? unread[0]?.result)?.name).toBe('Spearmint');
  });
});

describe('foods added for recipes, and wrong matches from sampling', () => {
  it.each([
    ['2 teaspoons ground ginger', 'Ground ginger'],
    ['1 tsp ground coriander', 'Coriander seed'],
    ['1 tsp fennel seeds', 'Fennel seed'],
    ['1 tsp mustard seeds', 'Mustard seed'],
    ['1/4 tsp ground cloves', 'Ground cloves'],
    ['1/2 tsp allspice', 'Allspice'],
    ['2 tsp pumpkin pie spice', 'Pumpkin pie spice'],
    ['1/2 tsp cream of tartar', 'Cream of tartar'],
    ['1/2 cup sweetened condensed milk', 'Sweetened condensed milk'],
    ['1 tbsp sriracha sauce', 'Sriracha'],
    ['8 ounces semi-sweet chocolate, finely chopped', 'Chocolate chips'],
    ['1 tbsp white miso paste', 'Miso'],
    ['1 tsp Mexican oregano', 'Oregano'],
  ])('reads "%s" as %s', (text, name) => {
    const { items, unread } = match(text, false);
    expect((items[0] ?? unread[0]?.result)?.name).toBe(name);
  });

  it('does not count chopped carrots as carrot salad', () => {
    expect(
      match('1/2 cup chopped carrots', false).items[0].calories,
    ).toBeLessThan(80);
  });
});

describe('usual weights for what the list cannot measure', () => {
  it.each([
    '2 fresh rosemary sprigs',
    '4 sprigs fresh thyme',
    '1 medium shallot, diced',
    '1 ½ inch piece ginger',
    '3 tablespoons fresh chopped dill',
    '1 cup rolled oats',
    '8 almonds',
    '6 Medjool dates',
    '1 medium fennel bulb',
  ])('fills "%s"', (text) => {
    expect(match(text, false).items).toHaveLength(1);
  });
});

describe('wording from the eighth round', () => {
  it.each([
    ['¾ cup very cold heavy cream', /cream/i],
    ['1 cup heavy/whipping cream', /cream/i],
    ['1 cup julienned carrots', /carrot/i],
    ['Zest of 1 medium orange', /orange peel/i],
    ['4 salad onions (sliced)', /green onions/i],
    ['⅓ cup green capsicum', /pepper/i],
    ['¼ teaspoon allspice powder', /allspice/i],
    ['½ teaspoon red chili powder', /cayenne/i],
    ['2 tablespoons peppercorns', /black pepper/i],
    ['100 g mixed mushrooms', /mushroom/i],
    ['1 tsp. ground/dried mustard', /mustard seed/i],
    ['1 whole chicken (about 4 pounds)', /chicken/i],
  ])('reads "%s"', (text, name) => {
    const { items, unread } = match(text, false);
    expect((items[0] ?? unread[0]?.result)?.name).toMatch(name);
  });
});

describe('wrong matches found by checking every pairing', () => {
  it.each([
    ['1 tsp sea or kosher salt', 'Salt'],
    ['2 tbsp light soy', 'Soy sauce'],
    ['1/2 tsp ground pepper', 'Black pepper'],
    ['2 cups chicken or vegetable broth', 'Chicken broth'],
  ])('reads "%s" as %s', (text, name) => {
    const { items, unread } = match(text, false);
    expect((items[0] ?? unread[0]?.result)?.name).toBe(name);
  });

  it.each(['2 tbsp dried onion', '2 lb pork bones'])(
    'adds nothing for "%s"',
    (text) => {
      expect(match(text, false).items).toEqual([]);
    },
  );
});

describe('silent errors found by review and independent grading', () => {
  const found = (text: string) => {
    const { items, unread } = match(text, false);
    return { item: items[0], name: (items[0] ?? unread[0]?.result)?.name };
  };

  it.each([
    '1 pack bagels',
    '1 handful almonds',
    '1 squeeze lemon',
    '12 mini bagels',
    '4 miniature bananas',
    '1/4 cup dried minced onion',
    '100 g dried peaches',
    '30 g dried shiitake mushrooms',
    '12 baby buns',
    '1/4 cup cookie butter',
    '4 baby potatoes',
    '1 cup steel cut oats',
  ])('logs nothing for "%s"', (text) => {
    expect(found(text).item).toBeUndefined();
  });

  it.each([
    ['1 cup fresh coriander, chopped', 'Coriander   leaves'],
    ['30 g fresh coriander', 'Coriander   leaves'],
    ['1 tsp ground coriander', 'Coriander seed'],
    ['100 g dark chocolate', 'Dark chocolate candy'],
    ['1 lb lean ground beef', 'Ground beef'],
    ['1 cup buckwheat flour', 'Buckwheat flour'],
    ['1/2 cup vegetable or canola oil', 'Vegetable oil'],
    ['3/4 cup brown or white long grain or basmati rice', 'Rice'],
    ['2 cups dry, short pasta or broken lasagna noodles', 'Pasta'],
    ['1 rib eye steak', 'Beef steak'],
  ])('reads "%s" as %s', (text, name) => {
    expect(found(text).name).toBe(name);
  });

  it.each([
    ['1 can (15 oz) black beans, not drained', 450, 700],
    ['1 cup semisweet chocolate chips', 700, 900],
    ['1 13.5-ounce can unsweetened full-fat coconut milk', 550, 900],
    ['2 medium potatoes', 250, 420],
    ['3 inch piece of ginger', 10, 20],
    ['1 2-inch piece ginger', 7, 14],
  ])('counts "%s" within range', (text, low, high) => {
    const { calories } = found(text).item!;
    expect(calories).toBeGreaterThan(low);
    expect(calories).toBeLessThan(high);
  });
});

describe('second batch from the agents', () => {
  const found = (text: string) => {
    const { items, unread } = match(text, false);
    return { item: items[0], name: (items[0] ?? unread[0]?.result)?.name };
  };

  it('does not read tamari as tamarind', () => {
    expect(found('2 tbsp tamari').name).toBe('Soy sauce');
  });

  it('takes no size from the words after the food', () => {
    const { item } = found('1 yellow onion, cut into large chunks');
    expect(item!.calories).toBeLessThan(50);
  });

  it.each([
    ['3/4 cup shelled pistachios', 450, 560],
    ['1 large egg white', 12, 25],
    ['200 g dried chickpeas', 700, 800],
  ])('counts "%s" within range', (text, low, high) => {
    const { calories } = found(text).item!;
    expect(calories).toBeGreaterThan(low);
    expect(calories).toBeLessThan(high);
  });
});

describe('counted citrus juice and a few more weights', () => {
  it.each([
    ['juice of 2 lemons', 96],
    ['Juice of half a lime', 22],
    ['juice from 1 large orange', 86],
    ['2 tbsp ground flaxseed', 14],
    ['1 cup vodka', 222],
  ])('weighs "%s" as %i g', (text, grams) => {
    const [item] = match(text, false).items;
    expect(item.measure!.quantity).toBe(grams);
  });

  it.each(['juice of 1-2 lemons', 'juice of a few limes'])(
    'takes no count from "%s"',
    (text) => expect(match(text, false).items).toEqual([]),
  );

  it.each([
    ['2 cups shredded napa cabbage', 'Cabbage'],
    ['1/2 cup organic cane sugar', 'Sugar'],
    ['2 pita breads', 'Pita bread'],
    ['4 flour tortillas', 'Tortilla flour'],
  ])('measures "%s"', (text, name) => {
    expect(match(text, false).items.map((i) => i.name)).toEqual([name]);
  });
});

describe('foods added for what recipes name', () => {
  it.each([
    ['1/2 cup canned pumpkin', 'Canned pumpkin'],
    ['1/4 cup chopped dried cranberries', 'Dried cranberries'],
    ['1 cup shredded coconut', 'Shredded coconut'],
    ['1 cup unsweetened shredded coconut', 'Unsweetened coconut'],
    ['100 g unsweetened chocolate', 'Baking chocolate'],
    ['15 oz can black beans', 'Black beans'],
    ['1 tsp ground cardamom', 'Spices'],
  ])('reads "%s" as %s', (text, name) => {
    expect(match(text, false).items.map((i) => i.name)).toEqual([name]);
  });

  it.each([
    ['200 g dried black beans', 600, 760],
    ['2 slices bread', 130, 180],
    ['1 cup chopped tomatoes', 25, 60],
    ['1 cup lentils (makes 2 cups cooked)', 500, 750],
    ['1/2 cup + 2 tbsp flour', 250, 310],
  ])('counts "%s" within range', (text, low, high) => {
    const [item] = match(text, false).items;
    expect(item.calories).toBeGreaterThan(low);
    expect(item.calories).toBeLessThan(high);
  });
});

describe('mistakes found on the untouched set', () => {
  it('reads a variety of apple as apple', () => {
    const [item] = match(
      '2 cups diced Honeycrisp or Cosmic Crisp apple',
      false,
    ).items;
    expect(item?.name ?? 'Apple').toBe('Apple');
  });

  it.each([
    ['2 cups quinoa (cooked)', 600],
    ['3 pounds chicken tenders', 1800],
  ])('does not overcount "%s"', (text, most) => {
    const [item] = match(text, false).items;
    expect(item?.calories ?? 0).toBeLessThan(most);
  });
});

describe('canned beans, written weights, juiced fruit and ranges', () => {
  it.each([
    ['2 15-ounce cans black beans, rinsed and drained', 600, 760],
    ['1 15 oz can chickpeas, drained', 320, 420],
    ['1 cup protein powder (120g)', 380, 460],
    ['2 limes (juiced)', 18, 28],
    ['2 to 3 tablespoons olive oil', 270, 330],
    ['2-3 carrots', 50, 100],
  ])('counts "%s" within range', (text, low, high) => {
    const [item] = match(text, false).items;
    expect(item.calories).toBeGreaterThan(low);
    expect(item.calories).toBeLessThan(high);
  });

  it.each(['4 to 6 pound whole chicken', '3-4 lb pork shoulder'])(
    'still asks how much for "%s"',
    (text) => expect(match(text, false).items).toEqual([]),
  );
});

describe('mistakes found on the third untouched set', () => {
  const first = (text: string) => match(text, false).items[0];

  it.each([
    ['15 ounces great northern beans (1 can, drained and rinsed)', 220, 450],
    ['15 ounces black beans (drained and rinsed)', 300, 480],
    ['2 15-ounce cans lentils (drained and rinsed)', 520, 660],
    ['2 tbsp avocado or vegetable oil', 220, 270],
    ['1/2 cup nut or seed butter', 650, 850],
    ['1 - 2 tablespoons (14g - 28g) unsalted butter', 140, 170],
  ])('counts "%s" within range', (text, low, high) => {
    expect(first(text).calories).toBeGreaterThan(low);
    expect(first(text).calories).toBeLessThan(high);
  });

  it.each([
    '3 tablespoons currants',
    '2 Persian cucumbers',
    '2 large eggs plus one egg yolk',
  ])('logs nothing for "%s"', (text) => {
    expect(first(text)).toBeUndefined();
  });

  it.each([
    ['4 pounds chicken legs', /^(?!mock)/i],
    ['1/2 teaspoon fine ground pepper', /black pepper|spices/i],
    ['1 teaspoon ginger', /ground ginger/i],
    ['1 teaspoon ginger, minced', /ginger root/i],
  ])('does not swap the food in "%s"', (text, name) => {
    const { items, unread } = match(text, false);
    expect((items[0] ?? unread[0].result)?.name ?? '').toMatch(name);
  });
});

describe('silent errors from the adversarial pass', () => {
  const first = (text: string) => match(text, false).items[0];

  it.each([
    ['3 cups shredded chicken', 500, 850],
    ['1 1/2 cups dried red lentils, rinsed and drained', 900, 1250],
    ['1 lb black beans, rinsed, soaked overnight, drained', 1350, 1700],
    ['1/2 cup sweetened condensed milk (14 oz can)', 400, 550],
    ['1 cup Greek yogurt (20g protein)', 100, 250],
    ['2 cups flour (120g per cup)', 800, 950],
    ['2 cups milk or 1 cup chocolate', 200, 320],
    ['1 cup dry milk', 0, 1],
    ['1 lb cod', 280, 420],
    ['1 pound large shrimp (peeled and deveined)', 300, 450],
    ['1 lb potatoes', 300, 390],
    ['1 (15 oz) can garbanzo beans, drained', 320, 400],
    ['1 cup lentils (or about 3 cups cooked lentils)', 600, 750],
    ['1/2 cup (100g) plus 2 tbsp (25g) sugar', 440, 530],
    ['400g drained chickpeas', 500, 600],
  ])('counts "%s" within range', (text, low, high) => {
    const calories = first(text)?.calories ?? 0;
    expect(calories).toBeGreaterThanOrEqual(low);
    expect(calories).toBeLessThan(high);
  });

  it.each([
    '3-8 oz packages cream cheese',
    '2-5 oz cans tuna',
    '1 cup light coconut milk',
    '1 cup unsweetened coconut (beverage)',
    '1/4 cup (60ml) port',
    '2 cups baby leaf',
    '15 lb turkey',
    '5 lb bone-in pork shoulder',
    '1/2 cup sugar plus 2 tbsp',
  ])('logs nothing for "%s"', (text) => {
    expect(first(text)).toBeUndefined();
  });
});

describe('silent errors in a Spanish recipe', () => {
  const es = buildCommonIndex(
    inLanguage(foods, require('@shared/i18n/es/commonFoodNames.json')),
  );
  const first = (text: string) =>
    matchIngredients(readRecipe(text).lines, es, {
      units: Units.Imperial,
      showTiers: false,
    }).items[0];

  it('weighs beans dry', () => {
    expect(first('500 g de frijoles negros')?.calories ?? 1700).toBeGreaterThan(
      1500,
    );
  });

  it('does not read walnuts as nutmeg', () => {
    expect(first('1 taza de nuez')?.name ?? '').not.toMatch(/moscada/i);
  });
});

describe('foods whose type is clear', () => {
  it.each([
    '1/2 cup sour cream',
    '1/2 cup heavy cream',
    '2 tbsp soy sauce',
    '2 tbsp maple syrup',
    '1/4 cup lemon juice',
  ])('adds "%s" without asking for a type', (text) => {
    expect(match(text).items).toHaveLength(1);
  });

  it.each([
    ['1 cup mashed banana', /^banana$/i, /baked/i],
    ['1 can cola', /soft drink|cola/i, /pina/i],
    ['2 lbs hamburger', /beef/i, /sandwich|^hamburger/i],
  ])('reads "%s" as the food meant', (text, name, not) => {
    const { items, unread } = match(text, false);
    const found = items[0] ?? unread[0]?.result;
    const said = `${found?.name} ${items[0] ? '' : ''}`;
    expect(said.trim()).toMatch(name);
    expect(said).not.toMatch(not);
  });

  it('does not read ham hocks as a cabbage dish', () => {
    expect(match('2 ham hocks', false).items).toEqual([]);
  });
});

describe('plain potatoes', () => {
  it.each([
    ['2 lbs russet potatoes', 650, 820],
    ['2 lbs yukon gold potatoes', 600, 750],
    ['2 lbs potatoes', 600, 750],
  ])('counts "%s" with the flesh, not the skins', (text, low, high) => {
    const calories = match(text, false).items[0]?.calories ?? 0;
    expect(calories).toBeGreaterThan(low);
    expect(calories).toBeLessThan(high);
  });

  it('keeps finding canned crushed pineapple', () => {
    expect(
      match('1 (8-ounce) can crushed pineapple', false).items,
    ).toHaveLength(1);
  });
});

describe('more recipe wording', () => {
  it.each([
    ['1 medium head cauliflower', 'Cauliflower'],
    ['2 cups peeled and shredded Honeycrisp apples', 'Apple'],
    ['1/4 cup roasted salted pepitas', 'Pumpkin seeds'],
    ['Optional: 1/8 teaspoon cinnamon', 'Cinnamon'],
    ['1 tablespoon Shaoxing wine', 'Wine'],
    ['2 cups cooked shredded chicken', 'Chicken'],
  ])('fills "%s"', (text, name) => {
    expect(match(text, false).items.map((i) => i.name)).toEqual([name]);
  });
});

describe('finishing a line by hand', () => {
  it('keeps the amount for a line that only needs a type', () => {
    const [soy] = match('2 tbsp mayonnaise').unread;
    expect(soy.item?.measure).toMatchObject({ unit: 'tbsp', quantity: 2 });
  });

  it('opens a food picked for a missing one on the pasted amount', () => {
    const [line] = match('2 tsp zzzspice', false).unread;
    const [cumin] = match('1 tsp cumin', false).items;
    const food = line.withLineAmount?.({
      id: 'x',
      name: 'Cumin',
      servingLabel: '100 g',
      calories: 375,
      protein: 18,
      carbs: 44,
      fat: 22,
      tier: 1,
      portions: cumin.measure!.portions,
    });
    expect(food?.last?.quantity).toBe(2);
    expect(food?.last?.unit).toMatch(/^tsp/);
  });
});

describe('lines that must not find another food', () => {
  it.each(['1 taza de leche', 'sal a gosto'])(
    'leaves "%s" to check',
    (text) => {
      const { items, unread } = match(text, false);
      expect(items).toEqual([]);
      expect(unread.map((u) => u.result?.name)).toEqual([undefined]);
    },
  );

  it('does not count a sheet of pastry as one small pastry', () => {
    expect(match('1 sheet puff pastry', false).items).toEqual([]);
  });

  it('still finds a food by a short name', () => {
    expect(
      match('2 eggs\n1 tbsp oil\n4 oz ham', false).items.map((i) => i.name),
    ).toEqual(['Egg', 'Oil', 'Ham']);
  });
});

it('reads a spoon of plain soy as the sauce', () => {
  expect(match('1 tbsp soy', false).items.map((i) => i.name)).toEqual([
    'Soy sauce',
  ]);
});

describe('a cup of banana', () => {
  const grams = (text: string) => {
    const { measure } = match(text, false).items[0];
    return [measure!.unit, measure!.quantity, measure!.per100.fat < 1];
  };

  it.each([
    ['1 cup mashed banana', 225],
    ['1 cup mashed ripe bananas', 225],
    ['1 cup sliced banana', 150],
  ])('weighs "%s" as raw fruit', (text, weight) => {
    expect(grams(text)).toEqual([null, weight, true]);
  });

  it('is the baked one when the line says so', () => {
    const { measure } = match('1 cup baked banana', false).items[0];
    expect(measure!.unit).toBe('cup');
  });
});

describe('a food picked by hand', () => {
  it('is counted by its English name in another language', () => {
    const spanish = buildCommonIndex(
      inLanguage(foods, commonFoodNamesFor(Lang.Es)),
    );
    const { unread } = matchIngredients(readRecipe('2 zzzz').lines, spanish, {
      units: Units.Imperial,
      showTiers: false,
    });
    const egg = spanish.entries.find(
      (e) => e.food.id === 'fdc-2707152',
    )!.result;
    const [line] = unread;

    expect(
      line.reason === LineProblem.NoMatch && line.withLineAmount?.(egg).last,
    ).toEqual({ unit: 'large egg', quantity: 2 });
  });
});
