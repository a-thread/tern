import { food as en } from '@shared/i18n/en/food';
import { food as es } from '@shared/i18n/es/food';
import { food as pt } from '@shared/i18n/pt/food';
import {
  IngredientSize,
  IngredientUnit,
  parseIngredientLine,
} from './ingredientLine';
import { readRecipe } from './recipeText';

describe('parseIngredientLine', () => {
  it.each([
    ['2 eggs', 2, IngredientUnit.Cup && null, 'eggs'],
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

describe('readRecipe', () => {
  it('finds the title and servings and stops at the method', () => {
    const recipe = readRecipe(
      'Lentil soup\nServes 4\nIngredients:\n1 cup lentils\n2 carrots\nMethod\nBoil for 20 minutes',
    );
    expect(recipe.name).toBe('Lentil soup');
    expect(recipe.servings).toBe(4);
    expect(recipe.lines.map((l) => l.food)).toEqual(['lentils', 'carrots']);
  });

  it('has no title or servings for a bare list', () => {
    expect(readRecipe('2 eggs\n1 cup milk')).toMatchObject({
      name: '',
      servings: null,
    });
  });
});

it('only reads a serving count where a number follows directly', () => {
  const recipe = readRecipe(
    'For the sauce:\n1 cup milk\nPrep time: 10 mins\nServe with 2 limes',
  );
  expect(recipe.servings).toBeNull();
  expect(recipe.lines.map((l) => l.text)).toEqual([
    '1 cup milk',
    'Serve with 2 limes',
  ]);
  expect(readRecipe('Serves about 4\n1 cup milk').servings).toBe(4);
  expect(readRecipe('Para 4 porciones\n1 taza de leche').servings).toBe(4);
});

describe('recipes copied from websites', () => {
  it('reads labels stacked over their values, and skips the timings', () => {
    const recipe = readRecipe(
      'Crisp Gnocchi\n\nservings\n4\nprep time\n5 minutes\ntotal time\n25 minutes\n\n1 tablespoon Dijon mustard',
    );
    expect(recipe.name).toBe('Crisp Gnocchi');
    expect(recipe.servings).toBe(4);
    expect(recipe.lines.map((l) => l.text)).toEqual([
      '1 tablespoon Dijon mustard',
    ]);
  });

  it('drops checkboxes after bullets, and the "Recipe:" before a title', () => {
    const recipe = readRecipe(
      'Recipe: Apple Crisp\nFilling:\n* ▢ 5 cups apples\n- [ ] 1 tsp salt',
    );
    expect(recipe.name).toBe('Apple Crisp');
    expect(recipe.lines.map((l) => l.text)).toEqual([
      '5 cups apples',
      '1 tsp salt',
    ]);
  });
});

it.each([en, es, pt])(
  'reads the example shown in the paste box (%#)',
  ({ pasteRecipe }) => {
    const recipe = readRecipe(pasteRecipe.example);
    expect(recipe.name).not.toBe('');
    expect(recipe.servings).toBe(8);
    expect(recipe.lines.map((l) => l.quantity)).toEqual([5, 0.5, 1]);
  },
);

describe('titles', () => {
  it('never takes an ingredient under a heading as the title', () => {
    const recipe = readRecipe('Ingredients:\nOlive oil\n2 eggs');
    expect(recipe.name).toBe('');
    expect(recipe.lines[0].text).toBe('Olive oil');
  });

  it('names the meal from a line that may be a title, and keeps it to check', () => {
    const recipe = readRecipe('Lentil soup\n1 cup lentils');
    expect(recipe.name).toBe('Lentil soup');
    expect(recipe.lines.map((l) => l.text)).toEqual([
      'Lentil soup',
      '1 cup lentils',
    ]);
  });

  it.each([
    'Easy Chicken, Rice and Beans',
    'Chicken or Beef Stew',
    'Large Pizza',
  ])('reads "%s" as a title', (title) => {
    expect(readRecipe(`${title}\n\n2 eggs`).name).toBe(title);
  });

  it('takes the servings written after a title', () => {
    const recipe = readRecipe('Porridge (serves 2)\n\n1 cup oats');
    expect(recipe).toMatchObject({ name: 'Porridge', servings: 2 });
    expect(recipe.lines).toHaveLength(1);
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

it('reads "1 tsp each" as a line for each food', () => {
  const { lines } = readRecipe('1 tsp each cumin, paprika and salt');
  expect(lines.map((l) => [l.food, l.quantity])).toEqual([
    ['cumin', 1],
    ['paprika', 1],
    ['salt', 1],
  ]);
});

describe('what a recipe says it makes', () => {
  const read = (said: string) =>
    readRecipe(`Soup\n${said}\nIngredients\n1 onion`);

  it.each([
    'Makes 2 cups',
    'Yield: 900 g loaf',
    'Makes 500 ml',
    'Makes 1 1/2 dozen cookies',
  ])('takes no serving count from "%s"', (said) => {
    const recipe = read(said);
    expect(recipe).toMatchObject({ name: 'Soup', servings: null });
    expect(recipe.lines.map((l) => l.text)).toEqual(['1 onion']);
  });

  it.each([
    '4 to 6 servings',
    '4-6 servings',
    'Serves 4 to 6',
    'Makes 4',
    'Serves 4.',
    'Serves 4, or 6 as a side',
  ])('reads the servings in "%s"', (said) => {
    expect(read(said)).toMatchObject({ name: 'Soup', servings: 4 });
  });

  it.each([
    '1x2x3x',
    'US Customary',
    'Metric',
    'Total 10 mins',
    'Notes\nKeeps for 3 days.',
    'Nutrition\nCalories: 200',
  ])('lists nothing for "%s"', (extra) => {
    const recipe = readRecipe(`Soup\nIngredients\n1 onion\n${extra}`);
    expect(recipe.lines.map((l) => l.text)).toEqual(['1 onion']);
  });
});

it('reads servings with a note after them', () => {
  const recipe = readRecipe('Chili\n6 servings (about 1 cup each)\n1 onion');
  expect(recipe).toMatchObject({ name: 'Chili', servings: 6 });
  expect(recipe.lines.map((l) => l.text)).toEqual(['1 onion']);
});
