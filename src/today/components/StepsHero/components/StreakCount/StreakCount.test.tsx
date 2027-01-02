import React from 'react';
import { act, render } from '@testing-library/react-native';

import { StreakCount } from './StreakCount';

let mockActivity = { streak: 6, complete: true };
jest.mock('@/domain/activity/ActivityContext', () => ({
  useActivity: () => mockActivity,
}));
let mockStill = false;
jest.mock('@shared/hooks/useReduceMotion', () => ({
  useReduceMotion: () => mockStill,
}));

beforeEach(() => {
  mockStill = false;
  jest.useFakeTimers();
});
afterEach(() => jest.useRealTimers());

const show = async (streak: number, complete = true) => {
  mockActivity = { streak, complete };
  const ui = await render(<StreakCount style={{}} />);
  const update = async (next: number, nextComplete = true) => {
    mockActivity = { streak: next, complete: nextComplete };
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

it('does not roll while a day’s data is still loading', async () => {
  const { ui, update } = await show(1, false);
  await update(6);
  expect(ui.queryByText('☀ 1 day', { includeHiddenElements: true })).toBeNull();
});

it('gives the count and its sparkles their own keys', async () => {
  const error = jest.spyOn(console, 'error').mockImplementation(() => {});
  const { update } = await show(6);
  await update(7);
  await act(() => jest.advanceTimersByTime(1000));
  await update(8);
  expect(error).not.toHaveBeenCalled();
  error.mockRestore();
});

it('only changes the number with reduce motion on', async () => {
  mockStill = true;
  const { ui, update } = await show(6);
  await update(7);
  expect(ui.getByText('☀ 7 days')).toBeTruthy();
  expect(
    ui.queryByText('☀ 6 days', { includeHiddenElements: true }),
  ).toBeNull();
});
