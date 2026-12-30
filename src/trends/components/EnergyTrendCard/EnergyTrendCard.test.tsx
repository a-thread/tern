import React from 'react';
import { act, render, screen } from '@testing-library/react-native';

import { addDays, dayKey } from '@shared/utils/date';
import { Meal } from '@/domain/food/models/foodEntry';
import { TrendRange } from '@shared/models/trendRange';
import { EnergyTrendCard } from './EnergyTrendCard';

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useFocusEffect: (effect: () => void) =>
    jest.requireActual('react').useEffect(effect, [effect]),
}));

const mockLoadHistory = jest.fn();
jest.mock('@/domain/food/FoodContext', () => {
  const food = {
    foodLog: [],
    loadHistory: (from: string, to: string) => mockLoadHistory(from, to),
    loadSkippedHistory: async () => ({}),
  };
  return { useFood: () => food };
});
const mockWeight = { weightEntries: [] as { lb: number; loggedAt: string }[] };
jest.mock('@/domain/weight/WeightContext', () => ({
  useWeight: () => mockWeight,
}));
jest.mock('@/domain/unwell-days/UnwellDaysContext', () => {
  const unwell = { days: [] };
  return { useUnwellDays: () => unwell };
});

const today = dayKey();
const daysAgo = (n: number) => addDays(today, -n);

/** 2,000 a day at a steady weight, from `oldest` to `newest` days ago. */
function logged(oldest: number, newest = 1) {
  const byDay: Record<string, unknown> = {};
  for (let n = newest; n <= oldest; n++)
    byDay[daysAgo(n)] = [Meal.Breakfast, Meal.Dinner].map((meal) => ({
      meal,
      calories: 1000,
      servings: 1,
    }));
  mockLoadHistory.mockResolvedValue(byDay);
}

const open = async (range: TrendRange) => {
  render(<EnergyTrendCard range={range} />);
  await act(async () => {});
};

beforeEach(() => {
  mockLoadHistory.mockReset();
  mockWeight.weightEntries = Array.from({ length: 200 }, (_, i) => ({
    lb: 170,
    loggedAt: `${daysAgo(i + 1)}T12:00:00`,
  }));
});

describe('EnergyTrendCard', () => {
  it.each([
    [TrendRange.Week, 7, 6 + 22],
    [TrendRange.Month, 30, 29 + 22],
    [TrendRange.SixMonths, 25, 24 * 7 + 22],
  ])('draws %s and reads far enough back for it', async (range, n, back) => {
    logged(200);
    await open(range);
    expect(mockLoadHistory).toHaveBeenCalledWith(daysAgo(back), daysAgo(1));
    expect(screen.getAllByRole('button')).toHaveLength(n);
    expect(screen.getByText(`${(2000).toLocaleString()} a day`)).toBeTruthy();
    expect(screen.getByText(/likely 1,\d{3} to 2,\d{3}/)).toBeTruthy();
  });

  it('says it is learning when the estimate has lapsed, and keeps the history', async () => {
    logged(200, 15);
    await open(TrendRange.Month);
    expect(screen.getByText('—')).toBeTruthy();
    expect(screen.getByText(/still learning/)).toBeTruthy();
    expect(screen.getAllByRole('button')).toHaveLength(30);
  });

  it('shows no chart before there is any estimate', async () => {
    logged(5);
    await open(TrendRange.Week);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });
});

it('keeps the last chart, faded, until a newly picked range is read', async () => {
  logged(200);
  const ui = render(<EnergyTrendCard range={TrendRange.Week} />);
  await act(async () => {});
  const history = await mockLoadHistory.mock.results[0].value;

  let answer = (_: unknown) => {};
  mockLoadHistory.mockReturnValue(new Promise((done) => (answer = done)));
  ui.rerender(<EnergyTrendCard range={TrendRange.Month} />);
  await act(async () => {});
  expect(screen.getByLabelText('Loading')).toBeTruthy();
  expect(screen.getAllByRole('button')).toHaveLength(7);

  await act(async () => answer(history));
  expect(screen.queryByLabelText('Loading')).toBeNull();
  expect(screen.getAllByRole('button')).toHaveLength(30);
});
