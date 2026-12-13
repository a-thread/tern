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
});

const cache = new Map<Promise<string>, () => Promise<string>>();
/** One stable `load` per promise, as useCallback would give. */
function loaderFor(p: Promise<string>) {
  if (!cache.has(p)) cache.set(p, () => p);
  return cache.get(p)!;
}
