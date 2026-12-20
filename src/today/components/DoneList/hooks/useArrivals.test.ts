import { act, renderHook } from '@testing-library/react-native';

import { useArrivals } from './useArrivals';

type Props = { day: string; todo: string[]; done: string[] };
const start: Props = { day: 'd1', todo: ['pill', 'water'], done: ['meals'] };
const show = (initialProps: Props) =>
  renderHook((p: Props) => useArrivals(p.day, p.todo, p.done), {
    initialProps,
  });

describe('useArrivals', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('is empty for rows that were done already', () => {
    expect(show(start).result.current.size).toBe(0);
  });

  it('marks a row that moved from left to do into done, then lets go', () => {
    const { result, rerender } = show(start);
    rerender({ day: 'd1', todo: ['water'], done: ['meals', 'pill'] });
    expect([...result.current]).toEqual(['pill']);
    act(() => jest.advanceTimersByTime(1200));
    expect(result.current.size).toBe(0);
  });

  it('ignores rows that show up because the day changed', () => {
    const { result, rerender } = show(start);
    rerender({ day: 'd2', todo: [], done: ['pill'] });
    expect(result.current.size).toBe(0);
  });
});
