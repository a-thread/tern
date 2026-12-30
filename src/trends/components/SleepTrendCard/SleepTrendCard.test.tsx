import React from 'react';
import { act, render } from '@testing-library/react-native';

import { ToastProvider } from '@shared/state/ToastContext';
import { ViewedDayProvider } from '@shared/state/ViewedDayContext';
import { addDays, dayKey, parseDayKey } from '@shared/utils/date';
import { SettingsProvider } from '@/domain/settings/SettingsContext';
import { MoodProvider } from '@/domain/mood/MoodContext';
import {
  createMemoryMoodRepository,
  type MoodRepository,
} from '@/domain/mood/mood.repository';
import { WaypointsProvider } from '@/domain/waypoints/WaypointsContext';
import { createMemoryWaypointsRepository } from '@/domain/waypoints/waypoints.repository';
import { SleepProvider } from '@/domain/sleep/SleepContext';
import { createMemorySleepRepository } from '@/domain/sleep/sleep.repository';
import type { SleepEntry } from '@/domain/sleep/models/sleepEntry';
import { TrendRange } from '@shared/models/trendRange';
import { SleepTrendCard } from './SleepTrendCard';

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

async function card(
  entries: SleepEntry[],
  mood: MoodRepository = createMemoryMoodRepository(),
) {
  const ui = render(
    <ToastProvider>
      <SettingsProvider
        repo={{
          load: async () => ({
            trackSleep: true,
            sleepDecided: true,
            trackMood: true,
          }),
          save: async () => {},
          hasLoggedAnything: async () => true,
        }}
      >
        <ViewedDayProvider>
          <WaypointsProvider repo={createMemoryWaypointsRepository()}>
            <MoodProvider repo={mood}>
              <SleepProvider repo={createMemorySleepRepository(entries)}>
                <SleepTrendCard range={TrendRange.Week} />
              </SleepProvider>
            </MoodProvider>
          </WaypointsProvider>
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
    ui.getByText('8 h');
    ui.getByText(/nightly average .* · rated 3\.5$/);
    ui.getByLabelText(/paler for Restless and fuller for Well rested/);
  });

  it('leaves the rating out when nothing is rated', async () => {
    const ui = await card([logged(today, null)]);
    expect(ui.queryByText(/· rated/)).toBeNull();
    ui.getByText(/^nightly average/);
  });

  it('compares mood after short and longer nights, from all the history', async () => {
    const mood = createMemoryMoodRepository();
    const entries: SleepEntry[] = [];
    for (let i = 0; i < 15; i++) {
      const day = addDays(today, -i);
      const short = i % 3 === 0;
      entries.push({
        ...logged(day, null),
        wakeAt: at(day, short ? 4 : 7),
      });
      await mood.save({ day, mood: short ? 5 : 7, stress: 5 });
    }
    const ui = await card(entries, mood);
    ui.getByText(
      'Across 15 nights with a check-in, your mood averaged 5.0 after sleeping under 6 h and 7.0 after longer nights.',
    );
  });
});
