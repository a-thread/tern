import { fishBySender, fishFromTitle } from './fishBySender';

const fish = (id: string, fromId: string, fromName: string) => ({
  id,
  fromId,
  fromName,
  day: '2026-11-29',
});

describe('fishBySender', () => {
  it('stacks fish from the same friend into one entry', () => {
    const grouped = fishBySender([
      fish('a', 'maya', 'Maya'),
      fish('b', 'sam', 'Sam'),
      fish('c', 'maya', 'Maya'),
      fish('d', 'maya', 'Maya'),
    ]);
    expect(grouped).toEqual([
      { fromId: 'maya', fromName: 'Maya', ids: ['a', 'c', 'd'] },
      { fromId: 'sam', fromName: 'Sam', ids: ['b'] },
    ]);
  });

  it('keeps two friends with the same name apart', () => {
    const grouped = fishBySender([
      fish('a', 'sam-1', 'Sam'),
      fish('b', 'sam-2', 'Sam'),
    ]);
    expect(grouped.map((g) => g.ids)).toEqual([['a'], ['b']]);
  });

  it('says how many when there is more than one', () => {
    expect(fishFromTitle({ fromName: 'Maya', ids: ['a'] })).toBe(
      'Maya brought you a fish',
    );
    expect(fishFromTitle({ fromName: 'Maya', ids: ['a', 'b', 'c'] })).toBe(
      'Maya brought you 3 fish',
    );
  });
});
