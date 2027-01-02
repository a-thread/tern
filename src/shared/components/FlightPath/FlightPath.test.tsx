import React from 'react';
import { AccessibilityInfo } from 'react-native';
import { act, render, screen } from '@testing-library/react-native';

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
