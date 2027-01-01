import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  BUNDLED_VERSION,
  createBundledCommonFoodsRepository,
} from './commonFoods.repository.bundled';

describe('bundled common foods', () => {
  it('has the full list', async () => {
    const foods = await createBundledCommonFoodsRepository().loadAll();
    expect(foods.length).toBeGreaterThan(2000);
    expect(foods.some((f) => f.name === 'Egg')).toBe(true);
  });

  it('does not start a spread, topping or snack on a huge serving', async () => {
    const foods = await createBundledCommonFoodsRepository().loadAll();
    const huge = foods
      .filter((f) => /^(margarine|pepperoni|kielbasa)$/i.test(f.name))
      .filter((f) => (f.kcal * (f.portions?.[0].grams ?? 100)) / 100 > 400)
      .map((f) => `${f.name} · ${f.detail}`);
    expect(huge).toEqual([]);
  });

  it('calls a whole order of nachos an order, not one nacho', async () => {
    const foods = await createBundledCommonFoodsRepository().loadAll();
    const first = foods
      .filter((f) => f.name === 'Nachos')
      .map((f) => f.portions?.[0].label);
    expect(first).not.toContain('nacho');
  });

  it('weighs a bell pepper and a zucchini as USDA sizes them', async () => {
    const foods = await createBundledCommonFoodsRepository().loadAll();
    const sizes = (name: string, detail: string) =>
      foods
        .find((f) => f.name === name && f.detail === detail)
        ?.portions?.filter((p) => /^(medium|small|large) /.test(p.label))
        .map((p) => p.grams);
    const peppers = [
      'raw',
      'sweet, red, raw',
      'sweet, green, raw',
      'bell, red, raw',
      'bell, green, raw',
      'bell, yellow, raw',
      'bell, orange, raw',
    ];
    for (const detail of peppers)
      expect([detail, sizes('Peppers', detail)]).toEqual([detail, [119, 74, 164]]);
    expect(sizes('Peppers', 'sweet, yellow, raw')).toEqual([119, 74, 186]);
    const yellow = foods.find((f) => f.detail === 'sweet, yellow, raw');
    expect(yellow?.portions?.map((p) => p.label)).not.toContain('pepper, large');
    expect(sizes('Zucchini', 'raw')).toEqual([196, 118, 323]);
    const zucchini = foods.find((f) => f.name === 'Zucchini' && f.detail === 'raw');
    expect(zucchini?.portions?.map((p) => p.label)).not.toContain('squash');
  });

  it('gives a variety only the sizes that fit it', async () => {
    const foods = await createBundledCommonFoodsRepository().loadAll();
    const grams = (name: string, detail: string) =>
      foods.find((f) => f.name === name && f.detail === detail)?.portions?.map((p) => p.grams);
    expect(grams('Peppers', 'jalapeno, raw')).not.toContain(46);
    expect(grams('Squash', 'winter, acorn, raw')).toEqual([431]);
    expect(grams('Squash', 'summer, yellow, raw')).toContain(196);
    expect(grams('Oranges', 'raw, navels')).toContain(96);
    expect(grams('Corn', 'raw')).toEqual(expect.arrayContaining([73, 90, 143]));
    expect(grams('Egg white', 'raw')).not.toContain(44);
  });

  it('keeps the plain food’s weights off what is really something else', async () => {
    const foods = await createBundledCommonFoodsRepository().loadAll();
    const grams = (name: string, detail: string) =>
      foods.find((f) => f.name === name && f.detail === detail)?.portions?.map((p) => p.grams) ?? [];
    expect(grams('Watermelon', 'seedless, rind only, raw')).not.toContain(286);
    expect(grams('Guavas', 'strawberry, raw')).not.toContain(55);
    expect(grams('Persimmons', 'native, raw')).not.toContain(170);
    expect(grams('Avocados', 'raw, florida')).not.toContain(150);
    expect(grams('Carrots', 'raw, salad')).not.toContain(61);
    expect(grams('Carrots', 'baby, raw')).not.toContain(60);
    expect(grams('Onions', 'sweet, raw')).not.toContain(110);
    expect(grams('Broccoli', 'chinese, raw')).not.toContain(151);
    expect(grams('Broccoli', 'stalks, raw')).not.toContain(31);
    expect(grams('Prickly pears', 'raw')).not.toContain(19);
    expect(grams('Cauliflower', 'green, raw')).not.toContain(265);
    // Bok choy is USDA's "chinese" cabbage.
    expect(grams('Cabbage', 'bok choy, raw')).toContain(840);
  });

  // Fails after a rebuild: set BUNDLED_VERSION to the hash it shows.
  it('is versioned as publishCommonFoods.ts versions it', () => {
    const raw = readFileSync(join(__dirname, 'commonFoods.json'), 'utf8');
    const hash = createHash('sha256').update(raw).digest('hex').slice(0, 16);
    expect(hash).toBe(BUNDLED_VERSION);
  });
});
