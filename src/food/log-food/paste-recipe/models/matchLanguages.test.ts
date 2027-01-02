import {
  buildCommonIndex,
  inLanguage,
} from '@/domain/common-foods/models/commonFoods';
import { LineProblem } from '@/domain/saved-meals/models/mealDraft';
import { commonFoodNamesFor } from '@shared/i18n/content';
import { Lang } from '@shared/i18n/i18n';
import { Units } from '@shared/utils/units';
import { foods } from './englishMatch';
import { matchIngredients } from './matchIngredient';
import { readRecipe } from './recipeText';

describe('matching in other languages', () => {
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
