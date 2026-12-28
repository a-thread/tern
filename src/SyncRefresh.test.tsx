import React from 'react';
import { act, render } from '@testing-library/react-native';

import { SyncRefresh } from './SyncRefresh';

const mockRead: string[] = [];
let mockFinishMood: () => void = () => {};
let mockChanged: { tables: Set<string> } | undefined;

jest.mock('./domain/sync/SyncContext', () => ({
  useSync: () => ({ changed: mockChanged }),
}));
jest.mock('./domain/settings/SettingsContext', () => ({
  useSettings: () => ({ reload: () => mockRead.push('settings') }),
}));
jest.mock('./domain/mood/MoodContext', () => ({
  useMood: () => ({
    reload: () =>
      new Promise<void>((resolve) => {
        mockFinishMood = () => {
          mockRead.push('mood');
          resolve();
        };
      }),
  }),
}));
function mockNothing() {
  return { reload: () => {} };
}
jest.mock('./domain/food/FoodContext', () => ({ useFood: mockNothing }));
jest.mock('./domain/weight/WeightContext', () => ({ useWeight: mockNothing }));
jest.mock('./domain/waypoints/WaypointsContext', () => ({
  useWaypoints: mockNothing,
}));
jest.mock('./domain/unwell-days/UnwellDaysContext', () => ({
  useUnwellDays: mockNothing,
}));
jest.mock('./domain/activity/ActivityContext', () => ({
  useActivity: () => ({ refresh: () => {} }),
}));
jest.mock('./domain/saved-meals/SavedMealsContext', () => ({
  useSavedMeals: mockNothing,
}));
jest.mock('./domain/medication/MedicationContext', () => ({
  useMedication: mockNothing,
}));
jest.mock('./domain/water/WaterContext', () => ({ useWater: mockNothing }));
jest.mock('./domain/digestion/DigestionContext', () => ({
  useDigestion: mockNothing,
}));
jest.mock('./domain/sleep/SleepContext', () => ({
  useSleep: () => ({ reloadLogged: () => {} }),
}));
jest.mock('./domain/meal-check-ins/MealCheckInsContext', () => ({
  useMealCheckIns: mockNothing,
}));
jest.mock('./domain/movement/MovementContext', () => ({
  useMovement: mockNothing,
}));
jest.mock('./domain/day-notes/DayNotesContext', () => ({
  useDayNotes: mockNothing,
}));

describe('SyncRefresh', () => {
  // A tracker switched on before its entries are read would take their award back.
  it('reads settings again only once the entries are in', async () => {
    mockChanged = { tables: new Set(['settings', 'mood_checkins']) };
    render(<SyncRefresh />);
    expect(mockRead).toEqual([]);

    await act(async () => mockFinishMood());

    expect(mockRead).toEqual(['mood', 'settings']);
  });
});
