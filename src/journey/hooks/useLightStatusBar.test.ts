import { StatusBar } from 'react-native';
import { renderHook } from '@testing-library/react-native';

import { useLightStatusBar } from './useLightStatusBar';

jest.mock('@react-navigation/native', () => ({
  useFocusEffect: jest.requireActual('react').useEffect,
}));

it('holds light text while focused, and lets go on leaving', () => {
  const entry = {} as ReturnType<typeof StatusBar.pushStackEntry>;
  const push = jest.spyOn(StatusBar, 'pushStackEntry').mockReturnValue(entry);
  const pop = jest.spyOn(StatusBar, 'popStackEntry').mockReturnValue();
  const { unmount } = renderHook(() => useLightStatusBar());
  expect(push).toHaveBeenCalledWith({ barStyle: 'light-content' });
  expect(pop).not.toHaveBeenCalled();
  unmount();
  expect(pop).toHaveBeenCalledWith(entry);
});
