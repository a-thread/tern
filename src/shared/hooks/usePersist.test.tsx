import { act, renderHook } from '@testing-library/react-native';

import { usePersist } from './usePersist';

describe('usePersist', () => {
  it('reloads what is viewed now when a write fails after the day changed', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const yesterday = jest.fn();
    const today = jest.fn();
    let fail!: (e: Error) => void;
    const { result, rerender } = renderHook(
      ({ reload }: { reload: () => void }) => usePersist(reload),
      { initialProps: { reload: yesterday } },
    );
    act(() =>
      result.current(new Promise((_, reject) => (fail = reject)), {
        log: 'Could not save',
        toast: 'Couldn’t save',
      }),
    );
    rerender({ reload: today });

    await act(async () => fail(new Error('offline')));

    expect(today).toHaveBeenCalledTimes(1);
    expect(yesterday).not.toHaveBeenCalled();
    warn.mockRestore();
  });
});
