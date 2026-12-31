import React from 'react';
import { Animated } from 'react-native';
import { act, render } from '@testing-library/react-native';
import { useFonts } from '@expo-google-fonts/fraunces';

import App from './App';

jest.mock('@expo-google-fonts/fraunces', () => ({ useFonts: jest.fn() }));
jest.mock('@/useLanguageReload', () => ({ useLanguageReload: () => {} }));
jest.mock('@/useFirstLaunchUpdate', () => ({
  useFirstLaunchUpdate: () => true,
}));
jest.mock('@/crash/crashReporting', () => ({ startCrashReporting: () => {} }));
jest.mock('@/crash/fatalErrors', () => ({ installFatalHandler: () => {} }));
jest.mock(
  '@/crash/components/CrashBoundary/CrashBoundary',
  () =>
    function Unguarded({ children }: { children: React.ReactNode }) {
      return children;
    },
);
// Still on its own loading step, as it is just after the fonts arrive.
jest.mock('@/AuthGate', () => {
  const Loading = jest.requireActual(
    '@shared/components/LoadingScreen/LoadingScreen',
  ).default;
  return function Gate() {
    return <Loading />;
  };
});
jest.mock('@/AppProviders', () => ({ AppProviders: () => null }));
jest.mock('@/navigation/RootNavigator', () => () => null);
jest.mock('@/navigation/AppNavigationContainer', () => ({
  AppNavigationContainer: () => null,
}));
// Like the real one: the outermost draws nothing until the phone has measured the screen edges.
jest.mock('react-native-safe-area-context', () => {
  const { createContext, useContext, useEffect, useState } =
    jest.requireActual('react');
  const { View } = jest.requireActual('react-native');
  const Measured = createContext(false);
  function SafeAreaProvider({ children }: { children: React.ReactNode }) {
    const inherited = useContext(Measured);
    const [measured, setMeasured] = useState(inherited);
    useEffect(() => setMeasured(true), []);
    return measured ? (
      <Measured.Provider value>{children}</Measured.Provider>
    ) : null;
  }
  return { SafeAreaProvider, SafeAreaView: View };
});

afterEach(() => jest.restoreAllMocks());

describe('App', () => {
  it('flies one loading screen from the fonts into the first gate', async () => {
    const fonts = useFonts as jest.Mock;
    fonts.mockReturnValue([false]);
    const loop = jest.spyOn(Animated, 'loop');
    const ui = render(<App />);
    await act(async () => {});
    const started = loop.mock.calls.length;
    expect(started).toBeGreaterThan(0);

    fonts.mockReturnValue([true]);
    ui.rerender(<App />);
    await act(async () => {});
    expect(loop).toHaveBeenCalledTimes(started);
  });
});
