import React from 'react';
import { render } from '@testing-library/react-native';

import { CalmKind, type CalmDay } from '../../hooks/useCalmDay';
import { CalmDayHero } from './CalmDayHero';

let mockFocused = true;
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useIsFocused: () => mockFocused,
}));
jest.mock('@/navigation/useAppNavigation', () => ({
  useRootNavigation: () => ({ navigate: jest.fn() }),
}));
jest.mock('@shared/state/ViewedDayContext', () => ({
  useViewedDay: () => ({ isToday: true }),
}));
jest.mock('@/domain/activity/ActivityContext', () => ({
  useActivity: () => ({ todaySteps: 200, streak: 3, stepsReadable: true }),
}));
jest.mock('@/domain/settings/SettingsContext', () => ({
  useSettings: () => ({ settings: { reminders: [] } }),
}));
jest.mock('@/domain/settings/models/reminderConfig', () => ({
  remindersOn: () => [],
}));
jest.mock('../../hooks/useUnwellDay', () => ({
  useUnwellDay: () => ({ tomorrowMarked: false, keepTomorrow: jest.fn() }),
}));
// The scene itself has its own tests: only what flies in its sky matters here.
jest.mock('../RestScene/RestScene', () => ({
  RestScene: ({ sky }: { sky: React.ReactNode }) => sky,
}));

const calm = { kind: CalmKind.Rest, entrance: false, leaving: false };
const flock = () =>
  render(
    <CalmDayHero heroRef={React.createRef()} calm={calm as CalmDay} />,
  ).queryByTestId('flock');

describe('CalmDayHero', () => {
  it('flies terns over the log only while Today is in front', () => {
    mockFocused = true;
    expect(flock()).not.toBeNull();
    mockFocused = false;
    expect(flock()).toBeNull();
  });
});
