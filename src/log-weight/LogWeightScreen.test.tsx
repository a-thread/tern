import React, { useEffect } from 'react';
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
import { TrendRange } from '@shared/models/trendRange';
import {
  TrendRangeProvider,
  useTrendRange,
} from '@shared/state/TrendRangeContext';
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

/** As picking a period on Trends would. */
function Chosen({ range }: { range: TrendRange }) {
  const [, choose] = useTrendRange();
  useEffect(() => choose(range), [choose, range]);
  return null;
}

function show(backend: Backend, range = TrendRange.Month) {
  render(
    <SafeAreaProvider initialMetrics={metrics}>
      <SettingsProvider repo={backend.settings}>
        <ViewedDayProvider>
          <WaypointsProvider repo={backend.waypoints}>
            <WeightProvider repo={backend.weight}>
              <TrendRangeProvider>
                <Chosen range={range} />
                <Loaded>
                  <LogWeightScreen
                    {...({ navigation: { goBack() {} } } as any)}
                  />
                </Loaded>
              </TrendRangeProvider>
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

it('shows the smoothed trend, charted over the chosen period', async () => {
  show(await weighedIn([29, 200], [0, 180]));

  // The trend is 200 at the first weigh-in and 194 today.
  expect(await screen.findByText('194.0 lb')).toBeTruthy();
  expect(screen.getByText('Trend')).toBeTruthy();
  expect(screen.UNSAFE_queryByType(WeightTrend)).not.toBeNull();
});

it('keeps the trend up between weekly weigh-ins, with no chart for only one', async () => {
  show(await weighedIn([20, 200]));

  // A chart of one value would look like a spike.
  expect(await screen.findByText('200.0 lb')).toBeTruthy();
  expect(screen.UNSAFE_queryByType(WeightTrend)).toBeNull();
});

it('shows no trend without a weigh-in in the chosen period', async () => {
  show(await weighedIn([30, 200]));

  expect(await screen.findByDisplayValue('200.0')).toBeTruthy();
  expect(screen.queryByText('Trend')).toBeNull();
});

it('follows the period chosen on Trends', async () => {
  show(await weighedIn([100, 200], [0, 180]), TrendRange.SixMonths);

  expect(await screen.findByText('Last 6 months')).toBeTruthy();
  expect(screen.UNSAFE_queryByType(WeightTrend)).not.toBeNull();
});

it('looks back a month for the Week period when weigh-ins are weekly', async () => {
  show(await weighedIn([20, 200]), TrendRange.Week);

  expect(await screen.findByText('200.0 lb')).toBeTruthy();
  expect(screen.getByText('Last 30 days')).toBeTruthy();
});

it("writes the weight and the steps with the language's decimal mark", async () => {
  await Language.change(Lang.Pt);
  show(await weighedIn());

  // With nothing logged, one step up starts the ruler from 170 lb.
  fireEvent.press(await screen.findByText('+0,1'));

  expect(screen.getByDisplayValue('170,1')).toBeTruthy();
});
