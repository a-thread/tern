import React from 'react';
import { act, render } from '@testing-library/react-native';

import { ToastProvider } from '@shared/state/ToastContext';
import { ViewedDayProvider } from '@shared/state/ViewedDayContext';
import { addDays, dayKey, parseDayKey } from '@shared/utils/date';
import { SettingsProvider } from '@/domain/settings/SettingsContext';
import { SleepProvider } from '@/domain/sleep/SleepContext';
import { createMemorySleepRepository } from '@/domain/sleep/sleep.repository';
import type { SleepEntry } from '@/domain/sleep/models/sleepEntry';
import { TrendRange } from '../../models/trendRange';
import { SleepTrendCard } from './SleepTrendCard';

jest.mock('@/navigation/useAppNavigation', () => ({
  useRootNavigation: () => ({ navigate: jest.fn() }),
}));

const today = dayKey();
const at = (day: string, h: number) => {
  const d = parseDayKey(day);
  d.setHours(h);
  return d.toISOString();
};
const logged = (day: string, rating: number | null): SleepEntry => ({
  day,
  bedAt: at(addDays(day, -1), 23),
  wakeAt: at(day, 7),
  rating,
  updatedAt: at(day, 8),
});

async function card(entries: SleepEntry[]) {
  const ui = render(
    <ToastProvider>
      <SettingsProvider
        repo={{
          load: async () => ({ trackSleep: true, sleepDecided: true }),
          save: async () => {},
          hasLoggedAnything: async () => true,
        }}
      >
        <ViewedDayProvider>
          <SleepProvider repo={createMemorySleepRepository(entries)}>
            <SleepTrendCard range={TrendRange.Week} />
          </SleepProvider>
        </ViewedDayProvider>
      </SettingsProvider>
    </ToastProvider>,
  );
  for (let i = 0; i < 3; i++) await act(async () => {});
  return ui;
}

describe('SleepTrendCard', () => {
  it('adds the average rating to the headline once nights are rated', async () => {
    const ui = await card([
      logged(today, 4),
      logged(addDays(today, -1), 3),
      logged(addDays(today, -2), null),
    ]);
    ui.getByText(/rated 3\.5 on average$/);
    ui.getByLabelText(/paler for Restless and fuller for Well rested/);
  });

  it('leaves the rating out when nothing is rated', async () => {
    const ui = await card([logged(today, null)]);
    expect(ui.queryByText(/on average/)).toBeNull();
    ui.getByText(/^Usually asleep by/);
  });
});
