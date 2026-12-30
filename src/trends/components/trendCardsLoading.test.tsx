import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { createMemoryBackend } from '../../BackendContext';
import { SettingsProvider } from '../../domain/settings/SettingsContext';
import { TrendRange } from '@shared/models/trendRange';
import { CaloriesTrendCard } from './CaloriesTrendCard/CaloriesTrendCard';
import { EnergyTrendCard } from './EnergyTrendCard/EnergyTrendCard';
import { MovementTrendCard } from './MovementTrendCard/MovementTrendCard';
import WaterTrendCard from './WaterTrendCard/WaterTrendCard';

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useFocusEffect: (effect: () => void) =>
    jest.requireActual('react').useEffect(effect, [effect]),
}));

// Every history read goes through this one.
const mockRead = jest.fn();
jest.mock('../../domain/water/WaterContext', () => {
  const water = { totalOz: 0, loadRange: () => mockRead([]) };
  return { useWater: () => water };
});
jest.mock('../../domain/movement/MovementContext', () => {
  const movement = { todayMinutes: 0, loadRange: () => mockRead([]) };
  return { useMovement: () => movement };
});
jest.mock('../../domain/food/FoodContext', () => {
  const food = {
    foodLog: [],
    loadHistory: () => mockRead({}),
    loadSkippedHistory: async () => ({}),
  };
  return { useFood: () => food };
});
jest.mock('../../domain/weight/WeightContext', () => {
  const weight = { weightEntries: [] };
  return { useWeight: () => weight };
});
jest.mock('../../domain/unwell-days/UnwellDaysContext', () => {
  const unwell = { days: [] };
  return { useUnwellDays: () => unwell };
});

const answers = async (empty: unknown) => empty;
const fails = async () => {
  throw new Error('unreadable');
};

async function open(card: React.ReactNode) {
  render(
    <SettingsProvider repo={createMemoryBackend().settings}>
      {card}
    </SettingsProvider>,
  );
  await act(async () => {});
}

beforeEach(() => jest.spyOn(console, 'warn').mockImplementation(() => {}));
afterEach(() => jest.restoreAllMocks());

describe.each([
  [
    'water',
    <WaterTrendCard key='water' range={TrendRange.Week} />,
    /no water logged/,
  ],
  [
    'movement',
    <MovementTrendCard key='movement' range={TrendRange.Week} />,
    /no movement logged/,
  ],
  [
    'calories',
    <CaloriesTrendCard key='calories' range={TrendRange.Week} />,
    /no food logged/,
  ],
  [
    'energy',
    <EnergyTrendCard key='energy' range={TrendRange.Week} />,
    /weigh-ins/,
  ],
])('the %s card', (_, card, empty) => {
  it('says nothing about the history while it is loading', async () => {
    mockRead.mockImplementation(() => new Promise(() => {}));
    await open(card);
    expect(screen.queryByText(empty)).toBeNull();
  });

  it("says it couldn't load, and reads again on Try again", async () => {
    mockRead.mockImplementation(fails);
    await open(card);
    expect(screen.getByText("Couldn't load")).toBeTruthy();
    expect(screen.queryByText(empty)).toBeNull();

    mockRead.mockImplementation(answers);
    await act(async () => {
      fireEvent.press(screen.getByText('Try again'));
    });

    expect(screen.queryByText("Couldn't load")).toBeNull();
    expect(screen.getByText(empty)).toBeTruthy();
  });
});
