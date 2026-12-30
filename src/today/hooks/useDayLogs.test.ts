import { renderHook } from '@testing-library/react-native';

import { LogKind } from '@shared/components/LogReward/models/logKind';
import { useDayLogs } from './useDayLogs';

const mockDay = '2026-12-29';
let mockTrackFood = true;
let mockLoadedDay = mockDay;
jest.mock('@shared/state/ViewedDayContext', () => ({
  useViewedDay: () => ({ day: mockDay }),
}));
jest.mock('../../domain/settings/SettingsContext', () => ({
  useSettings: () => ({ settings: { trackFood: mockTrackFood } }),
}));
jest.mock('../../domain/food/FoodContext', () => ({
  useFood: () => ({
    loadedDay: mockLoadedDay,
    foodLog: [{ id: 'f1', meal: 'lunch' }],
    wasPutBack: () => false,
  }),
}));

const logs = () => renderHook(useDayLogs).result.current;

beforeEach(() => {
  mockTrackFood = true;
  mockLoadedDay = mockDay;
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
});
