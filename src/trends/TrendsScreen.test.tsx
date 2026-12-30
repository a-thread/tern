import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import {
  act,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';

import { TrendRange } from '@shared/models/trendRange';
import TrendsScreen from './TrendsScreen';

const mockRange = {
  range: TrendRange.Month as TrendRange,
  save: (_: TrendRange) => {},
};
jest.mock('../domain/settings/SettingsContext', () => ({
  useSettings: () => ({
    settings: { trendRange: mockRange.range },
    updateSettings: (patch: { trendRange: TrendRange }) =>
      mockRange.save(patch.trendRange),
  }),
}));
jest.mock('./hooks/useTrendsRefresh', () => ({
  useTrendsRefresh: () => ({ refreshControl: undefined, refreshKey: 0 }),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0 }),
}));
jest.mock('@shared/components/TabHeader/TabHeader', () => ({
  TabHeader: () => null,
}));

// Cards that can't draw a new range until told to, like a slow phone.
const mockCards = { ready: Promise.resolve(), drawn: [] as TrendRange[] };
jest.mock('./components/TrendCards/TrendCards', () => {
  const { memo, use } = jest.requireActual('react');
  return {
    TrendCards: memo(({ range }: { range: TrendRange }) => {
      if (range !== 'month') use(mockCards.ready);
      mockCards.drawn.push(range);
      return null;
    }),
  };
});

function App() {
  const [range, setRange] = useState(TrendRange.Month);
  mockRange.range = range;
  mockRange.save = setRange;
  return <TrendsScreen />;
}

const selected = (name: string) =>
  screen.getByRole('button', { name }).props.accessibilityState.selected;

it('highlights the picked range before the cards have redrawn', async () => {
  let finish = () => {};
  mockCards.ready = new Promise<void>((done) => (finish = done));
  render(<App />);

  await act(async () => {
    fireEvent.press(screen.getByRole('button', { name: '6 months' }));
  });
  expect(selected('6 months')).toBe(true);
  expect(selected('Month')).toBe(false);
  expect(new Set(mockCards.drawn)).toEqual(new Set([TrendRange.Month]));

  await act(async () => finish());
  expect(selected('6 months')).toBe(true);
  expect(mockCards.drawn).toContain(TrendRange.SixMonths);
});

it('keeps the range picker out of what scrolls', () => {
  render(<App />);
  const scroller = within(screen.UNSAFE_getByType(ScrollView));
  expect(scroller.queryByRole('button', { name: 'Month' })).toBeNull();
  expect(screen.getByRole('button', { name: 'Month' })).toBeTruthy();
});
