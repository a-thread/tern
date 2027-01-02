import { act, renderHook } from '@testing-library/react-native';

import { useGlideWidth } from './useGlideWidth';

let mockStill = false;
jest.mock('./useReduceMotion', () => ({ useReduceMotion: () => mockStill }));

type Width = { __getValue: () => string };
const read = (width: unknown) => (width as Width).__getValue();

describe('useGlideWidth', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => {
    jest.useRealTimers();
    mockStill = false;
  });

  it('starts at its value and glides to a new one', async () => {
    const { result, rerender } = await renderHook(
      (fraction: number) => useGlideWidth(fraction),
      { initialProps: 0.25 },
    );
    expect(read(result.current)).toBe('25%');

    await rerender(0.75);
    expect(read(result.current)).toBe('25%');

    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    expect(read(result.current)).toBe('75%');
  });

  it('jumps with reduce motion on', async () => {
    mockStill = true;
    const { result, rerender } = await renderHook(
      (fraction: number) => useGlideWidth(fraction),
      { initialProps: 0.25 },
    );
    await rerender(0.75);
    expect(read(result.current)).toBe('75%');
  });
});
