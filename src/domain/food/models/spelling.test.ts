import {
  buildCommonIndex,
  searchCommonFoods,
  type CommonFood,
} from '../../common-foods/models/commonFoods';
import { rankFoods } from './foodRanking';
import { FoodSource } from './foodSource';
import { ownBrandWords, respell } from './spelling';
import type { SearchResult } from '../sources/searchResult';
import { Lang } from '@shared/i18n/i18n';

const vocabulary = new Map(
  [
    'broccoli',
    'banana',
    'cheese',
    'vinho',
    'sticker',
    'lollipop',
    'avocado',
    'cerveza',
    'melancia',
    'spaghetti',
    'rice',
    'munster',
    'chicken',
    'breast',
    'milk',
    'powder',
  ].map((w) => [w, 1] as const),
);
const fix = (q: string) => respell(q, vocabulary, new Set(), Lang.En);

describe('respell', () => {
  it('leaves a well-known brand alone', () => {
    expect(fix('monster')).toBeNull();
  });

  it.each([
    ['brocoli', 'broccoli'],
    ['brocolli', 'broccoli'],
    ['bannana', 'banana'],
    ['chese', 'cheese'],
    ['bnana', 'banana'],
    ['avocadoe', 'avocado'],
    ['spagetti', 'spaghetti'],
    ['avacado', 'avocado'],
    ['abocado', 'avocado'],
    ['serveza', 'cerveza'],
    ['melancya', 'melancia'],
    ['chiken breast', 'chicken breast'],
    ['Chiken Braest', 'chicken breast'],
    ['chiken & rice', 'chicken and rice'],
  ])('corrects "%s"', (typed, expected) => {
    expect(fix(typed)).toBe(expected);
  });

  it.each([
    // Too short to guess at.
    'ryce',
    // Another word, or a brand: not a misspelling.
    'ninho',
    'snickers',
    'olipop',
    'chobani',
    // Still being typed.
    'brocc',
    'bananaf',
    'milka',
    'power',
    'chicken br',
    '12345',
  ])('leaves "%s" alone', (typed) => {
    expect(fix(typed)).toBeNull();
  });

  it('leaves the brand of your own food alone', () => {
    const own = ownBrandWords([{ brand: 'Brocoli' } as SearchResult]);
    expect(respell('brocoli', vocabulary, own, Lang.En)).toBeNull();
  });

  it('still corrects a word you only have in a food name', () => {
    const own = ownBrandWords([{ name: 'Brocoli' } as SearchResult]);
    expect(respell('brocoli', vocabulary, own, Lang.En)).toBe('broccoli');
  });
});

describe('a corrected search', () => {
  const food = (id: string, name: string): CommonFood => ({
    id,
    name,
    kcal: 30,
    protein: 2,
    carbs: 6,
    fat: 0,
    rank: 1,
    tier: 1,
  });
  const index = buildCommonIndex([food('1', 'Broccoli')]);
  const packaged: SearchResult = {
    id: 'off-1',
    name: 'Brocoli',
    servingLabel: '100 g',
    calories: 30,
    protein: 2,
    carbs: 6,
    fat: 0,
    tier: null,
    source: FoodSource.Off,
  };

  it('ranks what was typed above what was guessed', () => {
    const respelt = respell('brocoli', index.vocabulary);
    const rows = rankFoods(
      'brocoli',
      [
        {
          from: FoodSource.Common,
          foods: searchCommonFoods(index, respelt!),
        },
        { from: FoodSource.Off, foods: [packaged] },
      ],
      respelt,
    );
    expect(rows.map((r) => r.name)).toEqual(['Brocoli', 'Broccoli']);
  });

  it('keeps your own food first even when the typed word is late in its name', () => {
    const own = {
      ...packaged,
      name: 'Cheesy baked brocoli',
      source: undefined,
    };
    const rows = rankFoods(
      'brocoli',
      [
        { from: FoodSource.Mine, foods: [own] },
        {
          from: FoodSource.Common,
          foods: searchCommonFoods(index, 'broccoli'),
        },
      ],
      'broccoli',
    );
    expect(rows[0].name).toBe('Cheesy baked brocoli');
  });
});
