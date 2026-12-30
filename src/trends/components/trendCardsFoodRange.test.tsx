import React from 'react';
import { act, render, screen } from '@testing-library/react-native';

import { addDays, dayKey } from '@shared/utils/date';
import { TrendRange } from '@shared/models/trendRange';
import { CaloriesTrendCard } from './CaloriesTrendCard/CaloriesTrendCard';
import { DigestionTrendCard } from './DigestionTrendCard/DigestionTrendCard';

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useFocusEffect: (effect: () => void) =>
    jest.requireActual('react').useEffect(effect, [effect]),
}));

const mockLoadHistory = jest.fn();
jest.mock('../../domain/food/FoodContext', () => {
  const food = {
    foodLog: [],
    loadHistory: (from: string, to: string) => mockLoadHistory(from, to),
  };
  return { useFood: () => food };
});
jest.mock('../../domain/food/hooks/useFoodDisplay', () => ({
  useFoodDisplay: () => ({
    showCalories: true,
    showMacros: true,
    showFiber: true,
  }),
}));
jest.mock('../../domain/settings/SettingsContext', () => ({
  useSettings: () => ({ settings: { calorieTarget: 1700 } }),
}));
jest.mock('../../domain/digestion/DigestionContext', () => {
  const digestion = { entries: [] };
  return { useDigestion: () => digestion };
});

const today = dayKey();
const food = {
  calories: 500,
  protein: 20,
  carbs: 50,
  fat: 10,
  fiber: 12,
  servings: 1,
};

beforeEach(() =>
  mockLoadHistory
    .mockReset()
    .mockResolvedValue({ [addDays(today, -1)]: [food] }),
);

describe.each([
  ['calories', CaloriesTrendCard, /^daily average (.*) · target/],
  ['fiber', DigestionTrendCard, /^12g of fiber a day (.*)\.$/],
])('the %s average', (_, Card, sentence) => {
  it.each([
    [TrendRange.Week, 7, 'in the last 7 days'],
    [TrendRange.Month, 30, 'in the last 30 days'],
    [TrendRange.SixMonths, 180, 'in the last 6 months'],
  ])('covers the whole %s range and says so', async (range, days, words) => {
    render(<Card range={range} />);
    await act(async () => {});
    expect(mockLoadHistory).toHaveBeenCalledWith(
      addDays(today, -(days - 1)),
      today,
    );
    expect(screen.getByText(sentence)).toHaveTextContent(words, {
      exact: false,
    });
  });
});

it('drops the fiber line when the new range cannot be read', async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  const ui = render(<DigestionTrendCard range={TrendRange.Month} />);
  await act(async () => {});
  expect(screen.getByText(/of fiber a day/)).toBeTruthy();

  mockLoadHistory.mockRejectedValue(new Error('unreadable'));
  ui.rerender(<DigestionTrendCard range={TrendRange.SixMonths} />);
  await act(async () => {});
  expect(screen.queryByText(/of fiber a day/)).toBeNull();
});

it('shows it is loading a new range, and keeps the last figure under its own words', async () => {
  const ui = render(<CaloriesTrendCard range={TrendRange.Month} />);
  await act(async () => {});
  expect(screen.queryByLabelText('Loading')).toBeNull();

  let answer = (_: unknown) => {};
  mockLoadHistory.mockReturnValue(new Promise((done) => (answer = done)));
  ui.rerender(<CaloriesTrendCard range={TrendRange.SixMonths} />);
  await act(async () => {});
  expect(screen.getByLabelText('Loading')).toBeTruthy();
  expect(screen.getByText(/in the last 30 days/)).toBeTruthy();

  await act(async () => answer({ [addDays(today, -90)]: [food] }));
  expect(screen.queryByLabelText('Loading')).toBeNull();
  expect(screen.getByText(/in the last 6 months/)).toBeTruthy();
});

it("doesn't call a newly picked range failed while it is still being read", async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  mockLoadHistory.mockRejectedValue(new Error('unreadable'));
  const ui = render(<CaloriesTrendCard range={TrendRange.Month} />);
  await act(async () => {});
  expect(screen.getByText("Couldn't load")).toBeTruthy();

  mockLoadHistory.mockReturnValue(new Promise(() => {}));
  ui.rerender(<CaloriesTrendCard range={TrendRange.SixMonths} />);
  await act(async () => {});
  expect(screen.queryByText("Couldn't load")).toBeNull();
  expect(screen.getByLabelText('Loading')).toBeTruthy();
});

it('goes straight back to a range it already has after another one fails', async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  const ui = render(<CaloriesTrendCard range={TrendRange.Month} />);
  await act(async () => {});
  mockLoadHistory.mockRejectedValue(new Error('unreadable'));
  ui.rerender(<CaloriesTrendCard range={TrendRange.SixMonths} />);
  await act(async () => {});
  expect(screen.getByText("Couldn't load")).toBeTruthy();

  mockLoadHistory.mockReturnValue(new Promise(() => {}));
  ui.rerender(<CaloriesTrendCard range={TrendRange.Month} />);
  await act(async () => {});
  expect(screen.getByText(/in the last 30 days/)).toBeTruthy();
});

it('says nothing was logged in the range, not that nothing ever was', async () => {
  mockLoadHistory.mockResolvedValue({});
  render(<CaloriesTrendCard range={TrendRange.Week} />);
  await act(async () => {});
  expect(screen.getByText(/^no food logged in the last 7 days/)).toBeTruthy();
});
