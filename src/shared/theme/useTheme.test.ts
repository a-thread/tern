import { renderHook } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { darkTheme, lightTheme } from './themes';
import { themedStyles, useTheme } from './useTheme';

const phoneIs = (scheme: 'light' | 'dark') =>
  jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue(scheme);

afterEach(() => jest.restoreAllMocks());

it("follows the phone's setting, and changes with it", () => {
  phoneIs('light');
  const { result, rerender } = renderHook(() => useTheme());
  expect(result.current).toBe(lightTheme);
  phoneIs('dark');
  rerender({});
  expect(result.current).toBe(darkTheme);
});

it('builds a stylesheet once per theme', () => {
  const create = jest.fn(({ colors }: typeof lightTheme) => ({
    page: { backgroundColor: colors.paper },
  }));
  const useStyles = themedStyles(create);
  phoneIs('dark');
  const { result, rerender } = renderHook(() => useStyles());
  expect(result.current.page.backgroundColor).toBe(darkTheme.colors.paper);
  rerender({});
  expect(create).toHaveBeenCalledTimes(1);
});
