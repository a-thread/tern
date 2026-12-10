import {
  digestionDays,
  entriesOn,
  isValidRating,
  ratingWord,
  type DigestionEntry,
} from './digestionEntry';

const entry = (
  id: string,
  day: string,
  rating: number,
  time = '08:00',
): DigestionEntry => ({
  id,
  day,
  rating,
  loggedAt: `${day}T${time}:00.000Z`,
});

describe('digestion ratings', () => {
  it('accepts whole ratings from 1 to 5 only', () => {
    expect([1, 3, 5].every(isValidRating)).toBe(true);
    expect([0, 6, 2.5, NaN].some(isValidRating)).toBe(false);
  });

  it('has a word for each rating, kept on the scale', () => {
    expect(ratingWord(1)).toBe('Rough');
    expect(ratingWord(5)).toBe('Went great');
    expect(ratingWord(3.4)).toBe('Okay');
    expect(ratingWord(9)).toBe('Went great');
  });
});

describe('digestion days', () => {
  const entries = [
    entry('a', '2026-10-18', 2, '19:00'),
    entry('b', '2026-10-18', 5, '07:00'),
    entry('c', '2026-10-20', 3),
    entry('d', '2026-09-01', 1),
  ];

  it('lists a day in the order it was logged', () => {
    expect(entriesOn(entries, '2026-10-18').map((e) => e.id)).toEqual([
      'b',
      'a',
    ]);
  });

  it('counts and averages each day in the range, leaving out days with none', () => {
    expect(digestionDays(entries, '2026-10-01', '2026-10-31')).toEqual([
      { day: '2026-10-18', count: 2, average: 3.5 },
      { day: '2026-10-20', count: 1, average: 3 },
    ]);
  });
});
