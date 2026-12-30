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

  // Fails after a rebuild: set BUNDLED_VERSION to the hash it shows.
  it('is versioned as publishCommonFoods.ts versions it', () => {
    const raw = readFileSync(join(__dirname, 'commonFoods.json'), 'utf8');
    const hash = createHash('sha256').update(raw).digest('hex').slice(0, 16);
    expect(hash).toBe(BUNDLED_VERSION);
  });
});
