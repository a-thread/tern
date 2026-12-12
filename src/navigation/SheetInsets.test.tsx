import React from 'react';
import { Platform, Text } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import { space } from '@shared/theme';
import { SheetInsets } from './SheetInsets';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 59, left: 0, right: 0, bottom: 34 },
};

function Insets() {
  const { top, bottom } = useSafeAreaInsets();
  return <Text>{`${top} ${bottom}`}</Text>;
}

const show = () =>
  render(
    <SafeAreaProvider initialMetrics={metrics}>
      <SheetInsets>
        <Insets />
      </SheetInsets>
    </SafeAreaProvider>,
  );

describe('SheetInsets', () => {
  const os = Platform.OS;
  afterEach(() => {
    Platform.OS = os;
  });

  it('swaps the status bar inset for a small gap on iOS', async () => {
    Platform.OS = 'ios';
    await show();
    expect(screen.getByText(`${space.lg} 34`)).toBeTruthy();
  });

  it('keeps the status bar inset on Android, where the screen is full height', async () => {
    Platform.OS = 'android';
    await show();
    expect(screen.getByText('59 34')).toBeTruthy();
  });
});
