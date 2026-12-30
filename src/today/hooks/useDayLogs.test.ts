import { renderHook } from '@testing-library/react-native';

import { LogKind } from '@shared/components/LogReward/models/logKind';
import { useDayLogs } from './useDayLogs';

const mockDay = '2026-12-29';
let mockTrackFood = true;
let mockLoadedDay = mockDay;
let mockRead = true;
jest.mock('@shared/state/ViewedDayContext', () => ({
  useViewedDay: () => ({ day: mockDay }),
}));
jest.mock('../../domain/settings/SettingsContext', () => ({
  useSettings: () => ({
    settings: { trackWeight: true, trackFood: mockTrackFood },
  }),
}));
jest.mock('../../domain/food/FoodContext', () => ({
  useFood: () => ({
    loadedDay: mockLoadedDay,
    foodLog: [{ id: 'f1', meal: 'lunch' }],
    wasPutBack: () => false,
  }),
}));

let mockWeights: { id: string; loggedAt: string }[] = [];
jest.mock('../../domain/weight/WeightContext', () => ({
  useWeight: () => ({ loaded: mockRead, weightEntries: mockWeights }),
}));

let mockNights: Record<string, { source: string; rating: number | null }> = {};
jest.mock('../../domain/sleep/SleepContext', () => ({
  useSleep: () => ({ enabled: true, loaded: mockRead, nights: mockNights }),
}));

const logs = () => renderHook(useDayLogs).result.current;

beforeEach(() => {
  mockTrackFood = true;
  mockLoadedDay = mockDay;
  mockRead = true;
  mockNights = {};
  mockWeights = [];
});

describe('useDayLogs', () => {
  it('gives each logged food with its meal', () => {
    expect(logs()[LogKind.Meals]).toEqual([{ id: 'f1', spot: 'lunch' }]);
  });

  it('has nothing to say while food is off or still loading', () => {
    mockTrackFood = false;
    expect(logs()[LogKind.Meals]).toBeNull();
    mockTrackFood = true;
    mockLoadedDay = '2026-12-28';
    expect(logs()[LogKind.Meals]).toBeNull();
  });

  it('has nothing to compare against until the weigh-ins are read', () => {
    mockRead = false;
    expect(logs()[LogKind.Weight]).toBeNull();
  });

  it('counts a weigh-in on the viewed day only', () => {
    mockWeights = [
      { id: 'w1', loggedAt: `${mockDay}T12:00:00` },
      { id: 'w0', loggedAt: '2026-12-01T12:00:00' },
    ];
    expect(logs()[LogKind.Weight]).toMatchObject([{ id: 'w1' }]);
  });

  it('has nothing to compare against until the nights are read', () => {
    mockRead = false;
    expect(logs()[LogKind.Sleep]).toBeNull();
  });

  it('waits for a rating before counting a night from the health app', () => {
    mockNights = { [mockDay]: { source: 'healthKit', rating: null } };
    expect(logs()[LogKind.Sleep]).toEqual([]);
    mockNights = { [mockDay]: { source: 'healthKit', rating: 4 } };
    expect(logs()[LogKind.Sleep]).toHaveLength(1);
  });
});
