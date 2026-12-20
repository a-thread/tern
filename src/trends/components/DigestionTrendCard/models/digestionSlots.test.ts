import { TrendRange } from '@/trends/models/trendRange';
import { digestionSlots } from './digestionSlots';

const entry = (id: string, day: string, rating: number) => ({
  id,
  day,
  rating,
  loggedAt: `${day}T08:00:00.000Z`,
});

describe('digestionSlots', () => {
  it('has a place for each day, averaging what was logged', () => {
    const slots = digestionSlots(
      [entry('a', '2026-03-10', 2), entry('b', '2026-03-10', 5)],
      TrendRange.Week,
      '2026-03-12',
    );
    expect(slots.map((s) => s.key)[0]).toBe('2026-03-06');
    expect(slots).toHaveLength(7);
    expect(slots[4]).toEqual({ key: '2026-03-10', rating: 3.5 });
    expect(slots[6]).toEqual({ key: '2026-03-12', rating: null });
  });

  it('draws half a year in weeks, weighting each entry the same', () => {
    const slots = digestionSlots(
      [
        entry('a', '2026-03-09', 1),
        entry('b', '2026-03-10', 4),
        entry('c', '2026-03-10', 4),
      ],
      TrendRange.SixMonths,
      '2026-03-12',
    );
    expect(slots).toHaveLength(25);
    expect(slots[24].rating).toBe(3);
  });
});
