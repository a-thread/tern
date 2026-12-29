import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Lang, Language } from '@shared/i18n/i18n';
import { ViewedDayProvider } from '@shared/state/ViewedDayContext';
import { addDays, atTimeOn, dayKey } from '@shared/utils/date';
import { type Backend, createBlankMemoryBackend } from '../BackendContext';
import { SettingsProvider } from '../domain/settings/SettingsContext';
import { WaypointsProvider } from '../domain/waypoints/WaypointsContext';
import { useWeight, WeightProvider } from '../domain/weight/WeightContext';
import { WeightTrend } from '@shared/components/WeightTrend/WeightTrend';
import LogWeightScreen from './LogWeightScreen';

const metrics = {
  frame: { x: 0, y: 0, width: 360, height: 800 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

afterEach(() => Language.change(Lang.En));

/** As LoadGate does in the app: the screen reads its starting weight on first render. */
function Loaded({ children }: { children: React.ReactNode }) {
  return useWeight().ready ? <>{children}</> : null;
}

function show(backend: Backend) {
  render(
    <SafeAreaProvider initialMetrics={metrics}>
      <SettingsProvider repo={backend.settings}>
        <ViewedDayProvider>
          <WaypointsProvider repo={backend.waypoints}>
            <WeightProvider repo={backend.weight}>
              <Loaded>
                <LogWeightScreen
                  {...({ navigation: { goBack() {} } } as any)}
                />
              </Loaded>
            </WeightProvider>
          </WaypointsProvider>
        </ViewedDayProvider>
      </SettingsProvider>
    </SafeAreaProvider>,
  );
}

/** A backend holding only these weigh-ins, each some days ago. */
async function weighedIn(...weighIns: [daysAgo: number, lb: number][]) {
  const backend = createBlankMemoryBackend();
  for (const [daysAgo, lb] of weighIns)
    await backend.weight.add({
      id: `${daysAgo}`,
      lb,
      loggedAt: atTimeOn(addDays(dayKey(), -daysAgo)),
    });
  return backend;
}

it('averages only the last 7 days, not the last 7 weigh-ins', async () => {
  show(await weighedIn([30, 200], [0, 180]));

  // The trend is 200 a month ago and 194 today.
  expect(await screen.findByText('194.0 lb')).toBeTruthy();
});

it('counts a weigh-in six days ago, and charts the week', async () => {
  show(await weighedIn([6, 200], [0, 180]));

  expect(await screen.findByText('197.0 lb')).toBeTruthy();
  expect(screen.UNSAFE_queryByType(WeightTrend)).not.toBeNull();
});

it('draws no chart for a single weigh-in, which would look like a spike', async () => {
  show(await weighedIn([0, 180]));

  expect(await screen.findByText('180.0 lb')).toBeTruthy();
  expect(screen.UNSAFE_queryByType(WeightTrend)).toBeNull();
});

it('shows no weekly average without a weigh-in in the last 7 days', async () => {
  show(await weighedIn([7, 200]));

  expect(await screen.findByDisplayValue('200.0')).toBeTruthy();
  expect(screen.queryByText('7-day average')).toBeNull();
});

it("writes the weight and the steps with the language's decimal mark", async () => {
  await Language.change(Lang.Pt);
  show(await weighedIn());

  // With nothing logged, one step up starts the ruler from 170 lb.
  fireEvent.press(await screen.findByText('+0,1'));

  expect(screen.getByDisplayValue('170,1')).toBeTruthy();
});
