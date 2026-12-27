import type { SearchResult } from '@/domain/food/sources/searchResult';
import { asExamples, isFreeMiss, unsaidBrand } from './packagedMatches';

const match = (name: string) => ({ id: name, name }) as SearchResult;

const ids = (query: string, ...names: string[]) =>
  asExamples(query, names.map(match)).map((f) => f.id);

describe('isFreeMiss', () => {
  const miss = { locked: true, searching: true, onPhone: 0 };

  it('is a search without Plus that found nothing', () => {
    expect(isFreeMiss(miss)).toBe(true);
  });

  it.each([{ locked: false }, { searching: false }, { onPhone: 1 }])(
    'is not one with %o',
    (change) => {
      expect(isFreeMiss({ ...miss, ...change })).toBe(false);
    },
  );
});

describe('asExamples', () => {
  it('leads with a name that says more than what was typed', () => {
    expect(ids('zzzz', 'Zzzz', 'Zzzz eggs')).toEqual(['Zzzz eggs', 'Zzzz']);
  });

  it('keeps an exact name ahead of looser matches', () => {
    expect(ids('zzzz bar', 'Zzzz bar', 'Oat bar')[0]).toBe('Zzzz bar');
  });
});

describe('unsaidBrand', () => {
  it('drops a brand the name says', () => {
    expect(unsaidBrand('Hannaford Eggs', 'Hannaford')).toBeUndefined();
    expect(
      unsaidBrand('Ben & Jerry\u2019s Phish Food', "Ben & Jerry's"),
    ).toBeUndefined();
  });

  it('keeps one that is only part of a word', () => {
    expect(unsaidBrand('Kinder Bueno', 'Kind')).toBe('Kind');
  });

  it('keeps one that normalizes to nothing', () => {
    expect(unsaidBrand('Green tea', '\u4f0a\u85e4\u5712')).toBe(
      '\u4f0a\u85e4\u5712',
    );
  });

  it('has nothing to say without a brand', () => {
    expect(unsaidBrand('Green tea')).toBeUndefined();
  });
});
