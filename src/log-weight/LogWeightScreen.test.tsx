import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Lang, Language } from '@shared/i18n/i18n';
import { ViewedDayProvider } from '@shared/state/ViewedDayContext';
import { createMemoryBackend } from '../BackendContext';
import { SettingsProvider } from '../domain/settings/SettingsContext';
import { WaypointsProvider } from '../domain/waypoints/WaypointsContext';
import { WeightProvider } from '../domain/weight/WeightContext';
import LogWeightScreen from './LogWeightScreen';

const metrics = {
  frame: { x: 0, y: 0, width: 360, height: 800 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

afterEach(() => Language.change(Lang.En));

it("writes the weight and the steps with the language's decimal mark", async () => {
  await Language.change(Lang.Pt);
  const backend = createMemoryBackend();
  render(
    <SafeAreaProvider initialMetrics={metrics}>
      <SettingsProvider repo={backend.settings}>
        <ViewedDayProvider>
          <WaypointsProvider repo={backend.waypoints}>
            <WeightProvider repo={backend.weight}>
              <LogWeightScreen {...({ navigation: { goBack() {} } } as any)} />
            </WeightProvider>
          </WaypointsProvider>
        </ViewedDayProvider>
      </SettingsProvider>
    </SafeAreaProvider>,
  );

  // With nothing logged, one step up starts the ruler from 170 lb.
  fireEvent.press(await screen.findByText('+0,1'));

  expect(screen.getByDisplayValue('170,1')).toBeTruthy();
});
