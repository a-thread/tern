import { act, renderHook } from '@testing-library/react-native';

import { useLoader } from './useLoader';

/** A load that settles only when told to. */
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => (resolve = r));
  return { promise, resolve };
}

describe('useLoader', () => {
  it('keeps the newest load when an older one settles after it', async () => {
    const yesterday = deferred<string>();
    const today = deferred<string>();
    const loads: Record<string, Promise<string>> = {
      yesterday: yesterday.promise,
      today: today.promise,
    };
    const applied: string[] = [];
    const { rerender } = renderHook(
      ({ day }: { day: string }) =>
        useLoader(
          // A new `load` for each day, as a Context's useCallback gives.
          loaderFor(loads[day]),
          (v) => applied.push(v),
          'Could not load',
        ),
      { initialProps: { day: 'yesterday' } },
    );
    rerender({ day: 'today' });

    await act(async () => today.resolve('today'));
    await act(async () => yesterday.resolve('yesterday'));

    expect(applied).toEqual(['today']);
  });

  it('is not ready until the load that replaced the first one settles', async () => {
    const first = deferred<string>();
    const second = deferred<string>();
    const loads = [first.promise, second.promise];
    const load = () => loads.shift()!;
    const applied: string[] = [];
    const { result } = renderHook(() =>
      useLoader(load, (v) => applied.push(v), 'Could not load'),
    );
    act(() => void result.current.reload());

    await act(async () => first.resolve('first'));
    expect(result.current.ready).toBe(false);

    await act(async () => second.resolve('second'));
    expect(result.current.ready).toBe(true);
    expect(applied).toEqual(['second']);
  });
});

const cache = new Map<Promise<string>, () => Promise<string>>();
/** One stable `load` per promise, as useCallback would give. */
function loaderFor(p: Promise<string>) {
  if (!cache.has(p)) cache.set(p, () => p);
  return cache.get(p)!;
}
