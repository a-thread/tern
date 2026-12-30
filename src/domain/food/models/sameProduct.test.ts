import { stableMerge, dedupeFoods, rankFoods } from './foodRanking';
import { FoodSource } from './foodSource';
import type { SearchResult } from '../sources/searchResult';

const off = (
  id: string,
  name: string,
  brand: string | undefined,
  calories: number,
  [protein, carbs, fat]: number[] = [0, 0, 0],
): SearchResult => ({
  id,
  name,
  brand,
  calories,
  protein,
  carbs,
  fat,
  servingLabel: '100 g',
  tier: null,
  source: FoodSource.Off,
});
const ids = (list: SearchResult[]) => list.map((r) => r.id);
const ranked = (q: string, foods: SearchResult[]) =>
  rankFoods(q, [{ from: FoodSource.Off, foods }]);

describe('one packaged product under several labels', () => {
  it('shows once when its name is its brand, whatever the listing calls the maker', () => {
    const list = [
      off('a', 'Nutella', 'Nutella', 540),
      off('b', 'Nutella', 'Ferrero', 529),
      off('c', 'Nutella', undefined, 550),
    ];
    expect(ids(dedupeFoods(list))).toEqual(['a']);
  });

  it('reads two spellings of a brand, and a plural name, as one', () => {
    const list = [
      off('a', 'Sandwich cookie', 'Mondelez', 480),
      off('b', 'Sandwich cookies', 'mondelez-international', 470),
    ];
    expect(ids(dedupeFoods(list))).toEqual(['a']);
  });

  it('keeps a generic name apart for each maker', () => {
    const list = [
      off('a', 'Peanut butter', 'Jif', 590),
      off('b', 'Peanut butter', 'Skippy', 590),
      off('c', 'Peanut butter', undefined, 590),
    ];
    expect(ids(dedupeFoods(list))).toEqual(['a', 'b', 'c']);
  });

  it('is not fooled by one listing that gives the food as its brand', () => {
    const makers = ['Jif', 'Skippy', 'Pintola', 'Amul'];
    const list = [
      ...makers.map((m) => off(m, 'Peanut butter', m, 590)),
      off('junk', 'Peanut butter', 'Peanut Butter', 590),
    ];
    expect(ids(dedupeFoods(list))).toEqual([...makers, 'junk']);
  });

  it('keeps a leaner version of the same name', () => {
    const list = [
      off('full', 'Greek yogurt', 'Fage', 97, [9, 4, 5]),
      off('lean', 'Greek yogurt', 'Fage', 54, [10, 3, 0]),
    ];
    expect(ids(dedupeFoods(list))).toEqual(['full', 'lean']);
  });

  it('does not take drinks of one macro for each other', () => {
    const list = [
      off('a', 'Lemonade', 'Acme', 44, [0, 11, 0]),
      off('b', 'Lemonade', 'Acme', 20, [0, 5, 0]),
    ];
    expect(ids(dedupeFoods(list))).toEqual(['a', 'b']);
  });

  it('shows the usual figures when a serving was entered as 100 g', () => {
    const rows = ranked('quaker oats', [
      off('serving', 'Quaker Oats', 'Quaker', 150, [5, 27, 3]),
      off('a', 'Quaker Oats', 'Quaker', 375, [12.5, 67.5, 7.5]),
      off('b', 'Quaker Oats', 'Quaker', 370, [11, 59, 7.7]),
    ]);
    expect(ids(rows)).toEqual(['a']);
  });

  it('keeps a listing with other figures, below three other names', () => {
    const rows = ranked('coke zero', [
      off('a', 'Coke Zero', 'Coke', 0),
      off('odd', 'Coke Zero', 'Coke', 160, [1, 1, 16]),
      off('b', 'Coke Zero Cherry', 'Coke', 0),
      off('c', 'Coke Zero Lime', 'Coke', 0),
      off('d', 'Coke Zero Vanilla Bean', 'Coke', 0),
    ]);
    expect(ids(rows)).toEqual(['a', 'b', 'c', 'odd', 'd']);
  });

  it('leads with the figures most listings agree on', () => {
    const rows = ranked('coke zero', [
      off('odd', 'Coke Zero', 'Coke', 160, [1, 1, 16]),
      off('a', 'Coke Zero', 'Coke', 0),
      off('b', 'Coke Zero', 'Coke', 0),
    ]);
    expect(ids(rows)).toEqual(['a', 'odd']);
  });

  it('does not guess the usual figures from two listings', () => {
    const rows = ranked('quaker oats', [
      off('first', 'Quaker Oats', 'Quaker', 150, [5, 27, 3]),
      off('second', 'Quaker Oats', 'Quaker', 375, [12.5, 67.5, 7.5]),
    ]);
    expect(ids(rows)).toEqual(['first']);
  });

  it('keeps every row on screen when a later page shows a name is a brand', () => {
    const shown = ranked('crunchers', [
      off('a', 'Crunchers', 'Acme', 400),
      off('b', 'Crunchers', 'Bolt', 400),
    ]);
    const next = ranked('crunchers', [off('c', 'Crunchers', 'Crunchers', 400)]);
    expect(ids(stableMerge(shown, next, 30))).toEqual(['a', 'b']);
  });

  it('does not show an exact twin of a listing it merged', () => {
    const list = [
      off('serving', 'Quaker Oats', 'Quaker', 150, [5, 27, 3]),
      off('full', 'Quaker Oats', 'Quaker', 375, [12.5, 67.5, 7.5]),
      off('bare', 'Quaker Oats', 'Quaker', 375),
    ];
    expect(ids(dedupeFoods(list))).toEqual(['serving']);
  });

  it('never moves your own food down for packaged listings', () => {
    const mine = {
      ...off('mine', 'Coke Zero', 'Coke', 90, [1, 20, 0]),
      source: undefined,
    };
    const rows = rankFoods('coke zero', [
      { from: FoodSource.Mine, foods: [mine] },
      {
        from: FoodSource.Off,
        foods: [
          off('a', 'Coke Zero', 'Coke', 0),
          off('b', 'Coke Zero', 'Coke', 0),
          off('c', 'Coke Zero Cherry', 'Coke', 0),
          off('d', 'Coke Zero Lime', 'Coke', 0),
          off('e', 'Coke Zero Vanilla', 'Coke', 0),
        ],
      },
    ]);
    expect(ids(rows)[0]).toBe('mine');
  });

  it('keeps your own copy over the packaged ones', () => {
    const mine = {
      ...off('mine', 'Nutella', 'Nutella', 530),
      source: undefined,
    };
    const rows = rankFoods('nutella', [
      { from: FoodSource.Mine, foods: [mine] },
      { from: FoodSource.Off, foods: [off('a', 'Nutella', 'Ferrero', 540)] },
    ]);
    expect(ids(rows)).toEqual(['mine']);
    expect(rows[0].sizesFrom).toEqual({ id: 'a', source: FoodSource.Off });
  });
});

describe('one common food filed two ways', () => {
  const common = (
    id: string,
    name: string,
    calories: number,
    detail?: string,
  ) =>
    ({
      id,
      name,
      ...(detail ? { detail } : {}),
      servingLabel: '100 g',
      calories,
      protein: 1,
      carbs: 20,
      fat: 1,
      tier: null,
      source: FoodSource.Common,
    }) as SearchResult;

  it('shows once when a word only moved from the name to the detail', () => {
    const list = [
      common('a', 'Salsa barbecue', 172),
      common('b', 'Salsa', 165, 'barbecue'),
    ];
    expect(dedupeFoods(list).map((r) => r.id)).toEqual(['a']);
  });

  it('keeps both when their energy differs', () => {
    const list = [
      common('a', 'Crema batida', 250),
      common('b', 'Crema', 340, 'batida'),
    ];
    expect(dedupeFoods(list).map((r) => r.id)).toEqual(['a', 'b']);
  });

  it('still merges an exact twin of the copy it moved', () => {
    const list = [
      common('a', 'Salsa barbecue', 172),
      common('b', 'Salsa', 172, 'barbecue'),
      { ...common('c', 'Salsa', 172), source: FoodSource.Usda as const },
    ];
    expect(dedupeFoods(list).map((r) => r.id)).toEqual(['a']);
  });

  it('still shows once after you have logged one of them', () => {
    const list = [
      { ...common('mine', 'Salsa barbecue', 172), source: undefined },
      common('a', 'Salsa barbecue', 172),
      common('b', 'Salsa', 172, 'barbecue'),
    ];
    expect(dedupeFoods(list).map((r) => r.id)).toEqual(['mine']);
  });
});
