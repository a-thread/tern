import React from 'react';
import { AccessibilityInfo, StyleSheet } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { FlightPath } from './FlightPath';

beforeEach(() => {
  jest.useFakeTimers();
  jest
    .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
    .mockResolvedValue(false);
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

async function landing(progress: number, celebrate?: boolean) {
  await render(<FlightPath progress={progress} celebrate={celebrate} />);
  await act(async () => {
    jest.advanceTimersByTime(3000);
  });
  return screen.queryAllByTestId('sparkle', { includeHiddenElements: true });
}

it('sparkles once the bird lands on a reached goal', async () => {
  expect((await landing(1)).length).toBeGreaterThan(0);
});

it('has no sparkles short of the goal', async () => {
  expect(await landing(0.6)).toHaveLength(0);
});

it('has no sparkles on a day off', async () => {
  expect(await landing(1, false)).toHaveLength(0);
});

it('keeps the whole bird inside the drawing through the loop', async () => {
  await render(<FlightPath progress={1} />);
  const heights: number[] = [];
  for (let ms = 0; ms < 3000; ms += 34) {
    await act(async () => {
      jest.advanceTimersByTime(34);
    });
    const tree = JSON.stringify(screen.toJSON());
    const matrix = tree.match(/"matrix":\[([^\]]+)\]/);
    if (!matrix) continue;
    const [a, b, c, d, e, f] = matrix[1].split(',').map(Number);
    // The middle of the tern's own 2000 × 2000 artwork, and its scale.
    expect(Number.isFinite(e)).toBe(true);
    heights.push(b * 1000 + d * 1000 + f);
    expect(a * a + c * c).toBeGreaterThan(0);
  }
  expect(heights.length).toBeGreaterThan(10);
  // Half the bird is about 10 units tall.
  expect(Math.min(...heights)).toBeGreaterThanOrEqual(10);
});

it('keeps the sparkles on the goal ring when the drawing shrinks', async () => {
  await landing(1);
  await fireEvent(screen.getByTestId('flight-path'), 'layout', {
    nativeEvent: { layout: { width: 140, height: 56 } },
  });
  const burst = screen.getByTestId('goal-sparkles', {
    includeHiddenElements: true,
  });
  // Half size: half as far from the middle (140, 28) as the ring at (232, 26).
  expect(StyleSheet.flatten(burst.props.style)).toMatchObject({
    marginLeft: 46,
    top: 27,
  });
});
