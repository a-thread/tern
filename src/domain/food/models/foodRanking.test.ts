import type { SearchResult } from '../sources/searchResult';
import {
  dedupeFoods,
  matchesQuery,
  rankFoods,
  scoreResult,
  stableMerge,
  type RankedFood,
} from './foodRanking';
import { FoodSource } from './foodSource';

const food = (
  name: string,
  extra: Partial<SearchResult> = {},
): SearchResult => ({
  id: extra.id ?? name,
  name,
  servingLabel: '100 g',
  calories: 100,
  protein: 5,
  carbs: 10,
  fat: 2,
  tier: null,
  ...extra,
});

describe('scoreResult', () => {
  it('ranks exact, then name prefix, then word, then detail matches', () => {
    const exact = scoreResult(
      'greek yogurt',
      food('Greek yogurt'),
      FoodSource.Usda,
    );
    const prefix = scoreResult(
      'greek yog',
      food('Greek yogurt, plain'),
      FoodSource.Usda,
    );
    const words = scoreResult(
      'yogurt greek',
      food('Greek yogurt with honey'),
      FoodSource.Usda,
    );
    const detail = scoreResult(
      'plain',
      food('Greek yogurt', { detail: 'plain' }),
      FoodSource.Usda,
    );
    expect(exact).toBeGreaterThan(prefix);
    expect(prefix).toBeGreaterThan(words);
    expect(words).toBeGreaterThan(detail);
  });

  it('prefers shorter, more general names', () => {
    expect(scoreResult('rice', food('Rice'), FoodSource.Usda)).toBeGreaterThan(
      scoreResult(
        'rice',
        food('Rice pudding with raisins and cinnamon'),
        FoodSource.Usda,
      ),
    );
  });

  it('lifts a packaged food when the query names its brand', () => {
    const branded = food('Original bar', { brand: 'Clif' });
    expect(scoreResult('clif bar', branded, FoodSource.Off)).toBeGreaterThan(
      scoreResult('clif bar', food('Bar', { brand: 'Store' }), FoodSource.Off),
    );
  });

  it('sinks packaged rows with missing macros', () => {
    const complete = food('Oat bar', { brand: 'X' });
    const empty = food('Oat bar', { brand: 'X', protein: 0, carbs: 0, fat: 0 });
    expect(scoreResult('oat bar', complete, FoodSource.Off)).toBeGreaterThan(
      scoreResult('oat bar', empty, FoodSource.Off),
    );
  });
});

describe('matchesQuery', () => {
  it('matches word prefixes, not text inside words', () => {
    expect(matchesQuery(food('Pineapple'), 'app')).toBe(false);
    expect(matchesQuery(food('Apple pie'), 'app pie')).toBe(true);
    expect(matchesQuery(food('Bar', { brand: 'Clif' }), 'clif')).toBe(true);
  });
});

describe('dedupeFoods', () => {
  it('drops repeats of the same food with near-identical calories', () => {
    const list = [
      food('Oats', { id: 'a', calories: 379 }),
      food('oats', { id: 'b', calories: 381 }),
      food('Oats', { id: 'c', calories: 150 }),
    ];
    expect(dedupeFoods(list).map((r) => r.id)).toEqual(['a', 'c']);
  });
});

describe('rankFoods', () => {
  it('puts your own food first when it matches as well', () => {
    const ranked = rankFoods('oats', [
      {
        from: FoodSource.Common,
        foods: [food('Oats', { id: 'common-oats', calories: 379 })],
      },
      {
        from: FoodSource.Mine,
        foods: [food('Oats', { id: 'logged-oats', calories: 380 })],
      },
    ]);
    expect(ranked.map((r) => r.id)).toEqual(['logged-oats']);
    expect(ranked[0].from).toBe(FoodSource.Mine);
  });
});

describe('stableMerge', () => {
  const ranked = (id: string, score: number): RankedFood => ({
    ...food(id),
    from: FoodSource.Off,
    score,
  });

  it('keeps rows already shown in place when ordinary results arrive late', () => {
    const merged = stableMerge(
      ['a', 'b'],
      [ranked('c', 650), ranked('a', 600), ranked('b', 500)],
    );
    expect(merged.map((r) => r.id)).toEqual(['a', 'b', 'c']);
  });

  it('lets a much better late result rise to the top', () => {
    const merged = stableMerge(
      ['a', 'b'],
      [ranked('exact', 1100), ranked('a', 600), ranked('b', 500)],
    );
    expect(merged.map((r) => r.id)).toEqual(['exact', 'a', 'b']);
  });

  it('drops rows that no longer match', () => {
    const merged = stableMerge(['gone', 'a'], [ranked('a', 600)]);
    expect(merged.map((r) => r.id)).toEqual(['a']);
  });
});

describe('dishes', () => {
  it('puts the food itself above a dish it is only part of', () => {
    const rice = scoreResult(
      'white rice',
      food('Rice, white, cooked'),
      FoodSource.Usda,
    );
    const dish = scoreResult(
      'white rice',
      food('Beans and white rice'),
      FoodSource.Usda,
    );
    expect(rice).toBeGreaterThan(dish);
  });

  it('does not penalise a dish the query asks for', () => {
    // Both are exact matches of the same length; the soup isn't marked down for being soup.
    expect(
      scoreResult('chicken soup', food('Chicken soup'), FoodSource.Usda),
    ).toBe(scoreResult('chicken pho', food('Chicken pho'), FoodSource.Usda));
  });
});

describe('dedupeFoods and sizes', () => {
  it('keeps your copy, linked to the database copy when yours has no sizes', () => {
    const mine = food('Oatmeal', {
      id: 'logged-oatmeal',
      brand: 'Key Food',
      portions: [{ label: 'oz', grams: 28.35 }],
    });
    const off = food('Oatmeal', {
      id: '0851087000687',
      brand: 'Key Food',
      source: FoodSource.Off,
    });
    const [kept, ...rest] = dedupeFoods([mine, off]);
    expect(rest).toEqual([]);
    expect(kept.id).toBe('logged-oatmeal');
    expect(kept.sizesFrom).toEqual({
      id: '0851087000687',
      source: FoodSource.Off,
    });
  });

  it('leaves your copy alone when it already has a size', () => {
    const mine = food('Oatmeal', {
      id: 'logged-oatmeal',
      portions: [{ label: 'packet', grams: 35 }],
    });
    const off = food('Oatmeal', { id: '1', source: FoodSource.Off });
    expect(dedupeFoods([mine, off])[0].sizesFrom).toBeUndefined();
  });

  it('never points a database food at another product for its sizes', () => {
    const first = food('Oatmeal', { id: '1', source: FoodSource.Off });
    const second = food('Oatmeal', { id: '2', source: FoodSource.Off });
    expect(dedupeFoods([first, second])[0].sizesFrom).toBeUndefined();
  });
});
