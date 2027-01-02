import { food as en } from '@shared/i18n/en/food';
import { food as es } from '@shared/i18n/es/food';
import { food as pt } from '@shared/i18n/pt/food';
import { readRecipe } from './recipeText';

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

it.each([
  'Makes 2 qt',
  'Yields 2 gallons',
  'Makes 5 dl',
  'Rinde 2 tazas',
  'Rende 2 xícaras',
])('takes no serving count from the volume in "%s"', (said) => {
  expect(readRecipe(`Soup\n${said}\n1 onion`).servings).toBeNull();
});

it.each(['Nutrition Information\nCalories: 200', 'Equipment\n1 large pot'])(
  'stops the list at "%s"',
  (after) => {
    const recipe = readRecipe(`Soup\nIngredients\n1 onion\n${after}`);
    expect(recipe.lines.map((l) => l.text)).toEqual(['1 onion']);
  },
);

it('reads past Markdown heading marks', () => {
  const recipe = readRecipe(
    '## **Soup**\n**Ingredients**\n1 onion\n**Method**\nFry the onion.',
  );
  expect(recipe.name).toBe('Soup');
  expect(recipe.lines.map((l) => l.text)).toEqual(['1 onion']);
});

it.each([
  'Ingredients (serves 4)',
  'Ingredients for 4 people:',
  'Ingredientes para 4 personas',
])('knows "%s" for a heading, with its servings', (heading) => {
  const recipe = readRecipe(
    `Soup\n${heading}\n1 onion\nInstructions (10 min)\nFry it for 5 minutes`,
  );
  expect(recipe).toMatchObject({ name: 'Soup', servings: 4 });
  expect(recipe.lines.map((l) => l.text)).toEqual(['1 onion']);
});

it.each(['Tips', 'How to make it', 'Storage'])(
  'stops the list at "%s"',
  (heading) => {
    const recipe = readRecipe(`Soup\n1 onion\n${heading}\nKeep it warm.`);
    expect(recipe.lines.map((l) => l.text)).toEqual(['Soup', '1 onion']);
  },
);

it.each([
  'Serves four',
  'Feeds 4',
  'Rinde para 4 personas',
  'Serves four to six',
  'Four servings',
])('reads the servings in "%s"', (said) => {
  const recipe = readRecipe(`Soup\n${said}\n1 onion`);
  expect(recipe).toMatchObject({ name: 'Soup', servings: 4 });
  expect(recipe.lines.map((l) => l.text)).toEqual(['1 onion']);
});

it('takes no serving count from "Makes one 9-inch cake"', () => {
  expect(readRecipe('Soup\nMakes one 9-inch cake\n1 egg').servings).toBeNull();
});

it('skips section names written without a colon', () => {
  const recipe = readRecipe(
    'Ingredients\nFor serving\n1 lime\nSauce\n1 egg\nToppings\nFor garnish\n1 chili',
  );
  expect(recipe.lines.map((l) => l.text)).toEqual([
    '1 lime',
    '1 egg',
    '1 chili',
  ]);
});

it.each(['Makes 1 loaf', 'Makes one 9-inch cake', 'Yields 2 batches'])(
  'takes no serving count from "%s"',
  (said) => {
    expect(readRecipe(`Soup\n${said}\n1 egg`).servings).toBeNull();
  },
);

it('names the meal from a numbered title set off by a blank line', () => {
  const recipe = readRecipe('5 Spice Chicken\n\n1 onion\n2 eggs');
  expect(recipe.name).toBe('5 Spice Chicken');
  expect(recipe.lines.map((l) => l.text)).toEqual(['1 onion', '2 eggs']);
});

it.each(['2 eggs\n\n1 onion', '2 Large Eggs\n\n1 Red Onion\n\n1 Lime'])(
  'keeps the first ingredient of a spaced-out list %#',
  (list) => {
    const recipe = readRecipe(list);
    expect(recipe.name).toBe('');
    expect(recipe.lines[0].quantity).toBe(2);
  },
);

it.each([
  '7 Layer Dip\n\nIngredients\n1 onion',
  'One Pot Pasta\nServes one\n1 onion',
  'One Pot Pasta\n\n1 onion\n2 eggs',
])('names the meal from the numbered title %#', (text) => {
  const recipe = readRecipe(text);
  expect(recipe.name).toBe(text.split('\n')[0]);
  expect(recipe.lines[0].text).toBe('1 onion');
});

it.each([
  ['Makes 1 cake, serves 8', 8],
  ['Yield: 1 loaf (10 servings)', 10],
  ['Makes 12 mini loaf cakes', 12],
])('reads the stated count in "%s"', (said, servings) => {
  expect(readRecipe(`Soup\n${said}\n1 egg`).servings).toBe(servings);
});

it.each([
  '- **Ingredients**\n- 1 onion\n- **Method**\n- Fry it.',
  '__Ingredients__\n1 onion\n### Method:\nFry it.',
])('knows a bulleted or underlined heading %#', (body) => {
  const recipe = readRecipe(`Soup\n${body}`);
  expect(recipe.name).toBe('Soup');
  expect(recipe.lines.map((l) => l.text)).toEqual(['1 onion']);
});

it.each(['Recipe Notes', 'Tips for the best soup', 'Chef’s Tips'])(
  'stops the list at "%s"',
  (heading) => {
    const recipe = readRecipe(`Soup\nIngredients\n1 onion\n${heading}\nWarm.`);
    expect(recipe.lines.map((l) => l.text)).toEqual(['1 onion']);
  },
);

it.each([en, es, pt])('reads the example the paste screen shows', (text) => {
  const recipe = readRecipe(text.pasteRecipe.example);
  expect([!!recipe.name, recipe.servings]).toEqual([true, 8]);
  expect(recipe.lines.map((l) => l.quantity)).toEqual([5, 0.5, 1]);
});
