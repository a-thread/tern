import { renderHook } from '@testing-library/react-native';
import { AppState, type AppStateStatus } from 'react-native';
import { reloadAppAsync } from 'expo';

import { Language } from '@shared/i18n/i18n';
import { useLanguageReload } from './useLanguageReload';

jest.mock('expo', () => ({ reloadAppAsync: jest.fn(() => Promise.resolve()) }));

describe('useLanguageReload', () => {
  const listeners: ((state: AppStateStatus) => void)[] = [];
  const remove = jest.fn();

  beforeEach(() => {
    listeners.length = 0;
    jest.mocked(reloadAppAsync).mockClear();
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_, fn) => {
      listeners.push(fn as (state: AppStateStatus) => void);
      return { remove };
    });
  });

  afterEach(() => jest.restoreAllMocks());

  it('reloads when Tern comes back and the phone’s language changed', () => {
    jest.spyOn(Language, 'phoneChanged').mockReturnValue(true);
    renderHook(() => useLanguageReload());
    listeners.forEach((fn) => fn('background'));
    expect(reloadAppAsync).not.toHaveBeenCalled();
    listeners.forEach((fn) => fn('active'));
    expect(reloadAppAsync).toHaveBeenCalledTimes(1);
  });

  it('stays put when the language is the same, and stops listening on unmount', () => {
    jest.spyOn(Language, 'phoneChanged').mockReturnValue(false);
    const { unmount } = renderHook(() => useLanguageReload());
    listeners.forEach((fn) => fn('active'));
    expect(reloadAppAsync).not.toHaveBeenCalled();
    unmount();
    expect(remove).toHaveBeenCalled();
  });
});
