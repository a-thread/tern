import { act, renderHook } from '@testing-library/react-native';

import { useArrivals } from './useArrivals';

let mockFocused = true;
jest.mock('@react-navigation/native', () => ({
  useIsFocused: () => mockFocused,
}));

type Props = { day: string; todo: string[]; done: string[] };
const start: Props = { day: 'd1', todo: ['pill', 'water'], done: ['meals'] };
const show = (initialProps: Props) =>
  renderHook((p: Props) => useArrivals(p.day, p.todo, p.done), {
    initialProps,
  });

describe('useArrivals', () => {
  beforeEach(() => {
    mockFocused = true;
    jest.useFakeTimers();
  });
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

  // Logging from another screen: the tick would draw itself where nobody can see it.
  it('holds an arrival until the screen is in front again', () => {
    const { result, rerender } = show(start);
    mockFocused = false;
    rerender({ day: 'd1', todo: ['water'], done: ['meals', 'pill'] });
    act(() => jest.advanceTimersByTime(5000));
    expect(result.current.size).toBe(0);
    mockFocused = true;
    rerender({ day: 'd1', todo: ['water'], done: ['meals', 'pill'] });
    expect([...result.current]).toEqual(['pill']);
  });

  // "Meals logged" is listed while the next meal is still left to do.
  it('leaves a row that is still left to do as it is', () => {
    const { result, rerender } = show({
      day: 'd1',
      todo: ['meals', 'water'],
      done: ['meals'],
    });
    rerender({ day: 'd1', todo: ['meals'], done: ['meals', 'water'] });
    expect([...result.current]).toEqual(['water']);
  });
});
