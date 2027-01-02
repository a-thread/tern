import React from 'react';
import { act, render } from '@testing-library/react-native';

import { StreakCount } from './StreakCount';

let mockActivity = { streak: 6, ready: true };
jest.mock('@/domain/activity/ActivityContext', () => ({
  useActivity: () => mockActivity,
}));
jest.mock('@/domain/movement/MovementContext', () => ({
  useMovement: () => ({ loaded: true }),
}));
jest.mock('@/domain/unwell-days/UnwellDaysContext', () => ({
  useUnwellDays: () => ({ loaded: true }),
}));

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const show = async (streak: number, ready = true) => {
  mockActivity = { streak, ready };
  const ui = await render(<StreakCount style={{}} />);
  const update = async (next: number, nextReady = true) => {
    mockActivity = { streak: next, ready: nextReady };
    await ui.rerender(<StreakCount style={{}} />);
  };
  return { ui, update };
};

it('rolls from the old count to the new one, then keeps only the new', async () => {
  const { ui, update } = await show(6);
  await update(7);
  expect(ui.getByText('☀ 7 days')).toBeTruthy();
  expect(
    ui.getByText('☀ 6 days', { includeHiddenElements: true }),
  ).toBeTruthy();

  await act(() => jest.advanceTimersByTime(1000));
  expect(ui.getByText('☀ 7 days')).toBeTruthy();
  expect(
    ui.queryByText('☀ 6 days', { includeHiddenElements: true }),
  ).toBeNull();
});

it('does not roll when the count goes down', async () => {
  const { ui, update } = await show(6);
  await update(5);
  expect(
    ui.queryByText('☀ 6 days', { includeHiddenElements: true }),
  ).toBeNull();
});

it('does not roll while the streak is still loading', async () => {
  const { ui, update } = await show(1, false);
  await update(6);
  expect(ui.queryByText('☀ 1 day', { includeHiddenElements: true })).toBeNull();
});
