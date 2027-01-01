import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  bulkToCandidate,
  selectCommonFoods,
  type BulkFood,
  type Candidate,
  type Override,
} from './build';

describe('overrides.json', () => {
  it('never leaves a hand-picked food without a processing level', () => {
    const overrides = JSON.parse(
      readFileSync(join(__dirname, 'overrides.json'), 'utf8'),
    ) as Override[];
    expect(overrides.filter((o) => o.tier === null)).toEqual([]);
  });
});

const nutrients = (kcal: number, protein = 0, carbs = 0, fat = 0) => [
  { nutrient: { id: 1008, number: '208', unitName: 'kcal' }, amount: kcal },
  { nutrient: { id: 1003, number: '203', unitName: 'g' }, amount: protein },
  { nutrient: { id: 1005, number: '205', unitName: 'g' }, amount: carbs },
  { nutrient: { id: 1004, number: '204', unitName: 'g' }, amount: fat },
];

const bulk = (fdcId: number, description: string, extra: Partial<BulkFood> = {}): BulkFood => ({
  fdcId,
  description,
  foodNutrients: nutrients(100, 5, 10, 2),
  ...extra,
});

describe('bulkToCandidate', () => {
  it('cleans the name, keeps nutrition per 100 g and portions, and suggests a type', () => {
    const c = bulkToCandidate(
      bulk(171477, 'Chicken, broilers or fryers, breast, meat only, cooked, roasted', {
        foodCategory: { description: 'Poultry Products' },
        foodNutrients: nutrients(165, 31, 0, 3.6),
        foodPortions: [{ gramWeight: 86, amount: 0.5, modifier: 'breast, bone and skin removed', sequenceNumber: 1 }],
      }),
      'sr',
    );
    expect(c?.food).toMatchObject({
      id: 'fdc-171477',
      name: 'Chicken breast',
      detail: 'meat only, cooked, roasted',
      kcal: 165,
      protein: 31,
      tier: 1,
    });
    expect(c?.food.portions?.[0].grams).toBe(172);
  });

  it('leaves out baby food, restaurant items and branded names', () => {
    expect(bulkToCandidate(bulk(1, 'Babyfood, cereal, rice'), 'sr')).toBeNull();
    expect(bulkToCandidate(bulk(2, 'Restaurant, Chinese, fried rice'), 'sr')).toBeNull();
    expect(bulkToCandidate(bulk(3, "KELLOGG'S, Corn Flakes"), 'sr')).toBeNull();
    expect(bulkToCandidate(bulk(4, 'Apples, raw', { foodNutrients: [] }), 'sr')).toBeNull();
  });
});

describe('bulkToCandidate, everyday survey foods', () => {
  it('keeps "not further specified" foods, which are not brands', () => {
    expect(bulkToCandidate(bulk(1, 'Potato, mashed, NFS'), 'fndds')?.food).toMatchObject({
      name: 'Potato',
      detail: 'mashed',
    });
  });

  it('keeps the plain restaurant pizzas, the only everyday ones', () => {
    const slice = 'Pizza, cheese, from restaurant or fast food, medium crust';
    expect(bulkToCandidate(bulk(1, slice), 'fndds')?.food.name).toBe('Pizza');
    expect(bulkToCandidate(bulk(2, 'Potato, mashed, from restaurant'), 'fndds')).toBeNull();
  });
});

describe('selectCommonFoods', () => {
  const cand = (id: number, name: string, kind: Candidate['kind'], detail?: string): Candidate => ({
    kind,
    category: '',
    food: { id: `fdc-${id}`, name, ...(detail ? { detail } : {}), kcal: 100, protein: 1, carbs: 1, fat: 1, rank: 0, tier: null },
  });

  it('keeps one food per name and detail, preferring survey foods, and ranks general foods first', () => {
    const { foods } = selectCommonFoods(
      [cand(1, 'Banana', 'sr', 'raw'), cand(2, 'Banana', 'fndds', 'raw'), cand(3, 'Banana bread', 'fndds')],
      [],
    );
    expect(foods.map((f) => f.id)).toEqual(['fdc-2', 'fdc-3']);
    expect(foods.map((f) => f.rank)).toEqual([1, 2]);
  });

  it('applies overrides, ranks them first and reports the ones that matched nothing', () => {
    const { foods, unmatched } = selectCommonFoods(
      [cand(1, 'Rice', 'fndds', 'white, cooked'), cand(2, 'Orange juice', 'fndds'), cand(3, 'Lard', 'sr')],
      [
        { name: 'Orange juice', aliases: ['oj'], rank: 1, tier: 1 },
        { name: 'Lard', exclude: true },
        { name: 'Unicorn steak', rank: 2 },
      ],
    );
    expect(foods.map((f) => f.name)).toEqual(['Orange juice', 'Rice']);
    expect(foods[0]).toMatchObject({ aliases: ['oj'], tier: 1, rank: 1 });
    expect(unmatched).toEqual(['Unicorn steak']);
  });

  it('picks one variant by its detail, gives it every size, and drops the repeats', () => {
    const sizes = [
      { label: 'large egg', grams: 50 },
      { label: 'jumbo egg', grams: 63 },
    ];
    const { foods } = selectCommonFoods(
      [
        cand(1, 'Egg', 'fndds', 'whole, raw'),
        cand(2, 'Egg', 'fndds', 'whole, cooked'),
        cand(3, 'Egg', 'fndds', 'whole, cooked, scrambled'),
      ],
      [
        { name: 'Egg', matchDetail: 'whole, raw', detail: 'whole', rank: 1, portions: sizes },
        { name: 'Egg', matchDetail: 'whole, cooked', exclude: true },
        { name: 'Egg', matchDetail: 'whole, cooked, scrambled', rename: 'Scrambled egg', detail: '' },
      ],
    );
    expect(foods.map((f) => [f.name, f.detail])).toEqual([
      ['Egg', 'whole'],
      ['Scrambled egg', undefined],
    ]);
    expect(foods[0].portions).toEqual(sizes);
  });

  it('keeps only the listed preparations of a food when asked', () => {
    const { foods } = selectCommonFoods(
      [
        cand(1, 'Egg', 'sr', 'whole, raw'),
        cand(2, 'Egg', 'sr', 'whole, cooked, fried'),
        cand(3, 'Egg', 'sr', 'whole, dried'),
        cand(4, 'Egg', 'sr', 'whole, raw, frozen, pasteurized'),
      ],
      [
        { name: 'Egg', matchDetail: 'whole, raw', detail: 'raw', rank: 1, onlyListed: true },
        { name: 'Egg', matchDetail: 'whole, cooked, fried', detail: 'fried', rank: 1.1 },
      ],
    );
    expect(foods.map((f) => f.detail)).toEqual(['raw', 'fried']);
  });

  describe('borrowed sizes', () => {
    const row = (
      id: number,
      name: string,
      kind: Candidate['kind'],
      detail: string,
      ...portions: [string, number][]
    ): Candidate => {
      const c = cand(id, name, kind, detail);
      c.food.portions = portions.map(([label, grams]) => ({ label, grams }));
      return c;
    };
    const labels = (candidates: Candidate[]) =>
      Object.fromEntries(
        selectCommonFoods(candidates, []).foods.map((f) => [
          f.detail,
          f.portions?.map((p) => `${p.label} ${p.grams}`) ?? [],
        ]),
      );

    it('lends a plain food’s sizes to its varieties', () => {
      const got = labels([
        row(1, 'Apple', 'foundation', 'fuji, with skin, raw'),
        row(2, 'Apple', 'sr', 'raw, without skin', ['medium', 161]),
      ]);
      expect(got['fuji, with skin, raw']).toEqual(['medium apple 161']);
    });

    it('keeps one variety’s sizes away from the others', () => {
      const got = labels([
        row(1, 'Peppers', 'fndds', 'hot, raw', ['whole', 15]),
        row(2, 'Peppers', 'sr', 'banana, raw', ['medium', 46]),
        row(3, 'Peppers', 'foundation', 'banana or hungarian wax, seeded, raw'),
        row(4, 'Squash', 'sr', 'zucchini, baby, raw', ['medium', 11]),
        row(5, 'Squash', 'sr', 'winter, acorn, raw', ['squash', 431]),
        row(6, 'Squash', 'foundation', 'summer, yellow, raw'),
        row(7, 'Squash', 'sr', 'summer, all varieties, raw', ['medium', 196]),
        row(8, 'Squash', 'foundation', 'summer, green, zucchini, raw'),
      ]);
      expect(got['hot, raw']).toEqual(['pepper 15']);
      expect(got['banana or hungarian wax, seeded, raw']).toEqual(['medium pepper 46']);
      expect(got['summer, yellow, raw']).toEqual(['medium squash 196']);
      expect(got['summer, green, zucchini, raw']).toEqual(['medium squash 196']);
      expect(got['zucchini, baby, raw']).toEqual(['medium squash 11']);
      expect(got['winter, acorn, raw']).toEqual(['squash 431']);
    });

    it('takes a plain food’s sizes from the variety people usually mean', () => {
      const got = labels([
        row(1, 'Tomatoes', 'fndds', 'raw'),
        row(2, 'Tomatoes', 'sr', 'green, raw', ['medium', 100]),
        row(3, 'Tomatoes', 'sr', 'red, ripe, raw', ['medium', 123]),
      ]);
      expect(got.raw).toEqual(['medium tomato 123']);
    });

    it('lends the plain name’s sizes only to the kind it means', () => {
      const got = labels([
        row(1, 'Lettuce', 'fndds', 'raw', ['head', 539]),
        row(2, 'Lettuce', 'foundation', 'iceberg, raw'),
        row(3, 'Lettuce', 'fndds', 'arugula, raw', ['leaf', 2]),
      ]);
      expect(got['iceberg, raw']).toEqual(['head 539']);
      expect(got['arugula, raw']).toEqual(['leaf 2']);
    });

    it('reads USDA’s two words for one kind, and "meat and skin" as a kind', () => {
      const got = labels([
        row(1, 'Peppers', 'sr', 'sweet, green, raw', ['medium', 119]),
        row(2, 'Peppers', 'foundation', 'bell, green, raw'),
        row(3, 'Squab', 'sr', 'meat and skin, raw', ['squab', 199]),
        row(4, 'Squab', 'sr', 'light meat without skin, raw'),
      ]);
      expect(got['bell, green, raw']).toEqual(['medium pepper 119']);
      expect(got['light meat without skin, raw']).toEqual([]);
    });

    it('prefers a variety’s own sizes to the plain food’s', () => {
      const got = labels([
        row(1, 'Carrots', 'fndds', 'raw', ['medium', 61], ['small', 50]),
        row(2, 'Carrots', 'foundation', 'baby, raw'),
        row(3, 'Carrots', 'sr', 'baby, raw', ['medium', 10]),
      ]);
      expect(got['baby, raw']).toEqual(['medium carrot 10']);
    });

    it('keeps plain sizes from a kind that is really another food', () => {
      const got = labels([
        row(1, 'Onions', 'fndds', 'raw', ['medium', 110]),
        row(2, 'Onions', 'fndds', 'green, raw', ['whole', 15]),
        row(3, 'Onions', 'foundation', 'red, raw'),
      ]);
      expect(got['green, raw']).toEqual(['onion 15']);
      expect(got['red, raw']).toEqual(['medium onion 110']);
    });

    it('keeps whole egg sizes from the white', () => {
      const got = labels([
        row(1, 'Egg', 'sr', 'whole, raw', ['large egg', 50]),
        row(2, 'Egg', 'fndds', 'white only, raw', ['egg white', 33]),
      ]);
      expect(got['white only, raw']).toEqual(['egg white 33']);
    });

    it('treats channel catfish as the everyday catfish', () => {
      const got = labels([
        row(1, 'Catfish', 'foundation', 'farm raised, raw'),
        row(2, 'Catfish', 'sr', 'channel, farmed, raw', ['fillet', 159]),
      ]);
      expect(got['farm raised, raw']).toEqual(['fillet 159']);
    });
  });

  it('caps the list', () => {
    const many = Array.from({ length: 10 }, (_, i) => cand(i, `Food ${i}`, 'fndds'));
    expect(selectCommonFoods(many, [], 4).foods).toHaveLength(4);
  });
});
