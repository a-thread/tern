import React from 'react';
import { AccessibilityInfo, StyleSheet } from 'react-native';
import { act, render, screen } from '@testing-library/react-native';

import { Aurora } from './Aurora';

it('holds the ribbons in view with reduce motion on', async () => {
  jest
    .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
    .mockResolvedValue(true);
  await render(<Aurora />);
  await act(async () => {});
  // The test renderer shows an animated value as of the last render.
  await screen.rerender(<Aurora />);

  const sky = screen.getByTestId('aurora', { includeHiddenElements: true });
  for (const ribbon of sky.children) {
    if (typeof ribbon === 'string') continue;
    // Said outright: dropping an animated opacity can leave the native view at 0.
    // Through JSON, which reads an animated value as its number.
    const style = JSON.stringify(StyleSheet.flatten(ribbon.props.style));
    expect(JSON.parse(style).opacity).toBe(1);
  }
});
