import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { BackendProvider, createMemoryBackend } from '../BackendContext';
import { ToastProvider } from '@shared/state/ToastContext';
import {
  SettingsProvider,
  useSettings,
} from '../domain/settings/SettingsContext';
import { DataProvider } from '../domain/settings/DataContext';
import { WaypointsProvider } from '../domain/waypoints/WaypointsContext';
import { MovementProvider } from '../domain/movement/MovementContext';
import { ActivityProvider } from '../domain/activity/ActivityContext';
import { SleepProvider } from '../domain/sleep/SleepContext';
import { createMemorySubscriptionRepository } from '../domain/subscription/subscription.repository';
import { SubscriptionProvider } from '../domain/subscription/SubscriptionContext';
import { createMemoryTipJarRepository } from '../domain/tip-jar/tipJar.repository';
import { TipJarProvider } from '../domain/tip-jar/TipJarContext';
import WaterSettingsScreen from './water/WaterSettingsScreen';
import FoodSettingsScreen from './food/FoodSettingsScreen';
import SettingsScreen from './SettingsScreen';
import { UnwellDaysProvider } from '../domain/unwell-days/UnwellDaysContext';
import { createMemoryUnwellDaysRepository } from '../domain/unwell-days/unwellDays.repository';

const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate, goBack: jest.fn() }),
}));

const metrics = {
  frame: { x: 0, y: 0, width: 360, height: 800 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

let update: ReturnType<typeof useSettings>['updateSettings'];
function Grab() {
  update = useSettings().updateSettings;
  return null;
}

async function open(screen: React.ReactElement) {
  const backend = createMemoryBackend();
  const ui = render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ToastProvider>
        <SubscriptionProvider
          repo={createMemorySubscriptionRepository()}
          userId={null}
        >
          <TipJarProvider repo={createMemoryTipJarRepository()}>
            <BackendProvider backend={backend}>
              <SettingsProvider repo={backend.settings}>
                <DataProvider repo={backend.data}>
                  <WaypointsProvider repo={backend.waypoints}>
                    <MovementProvider repo={backend.movement}>
                      <UnwellDaysProvider
                        repo={createMemoryUnwellDaysRepository()}
                      >
                        <ActivityProvider
                          steps={backend.steps}
                          restDays={backend.restDays}
                          healthApp={backend.healthApp}
                        >
                          <SleepProvider repo={backend.sleep}>
                            <Grab />
                            {screen}
                          </SleepProvider>
                        </ActivityProvider>
                      </UnwellDaysProvider>
                    </MovementProvider>
                  </WaypointsProvider>
                </DataProvider>
              </SettingsProvider>
            </BackendProvider>
          </TipJarProvider>
        </SubscriptionProvider>
      </ToastProvider>
    </SafeAreaProvider>,
  );
  await waitFor(() => expect(ui.toJSON()).not.toBeNull());
  return ui;
}

beforeEach(() => mockNavigate.mockClear());

describe('Settings index', () => {
  const props = {
    navigation: {
      navigate: mockNavigate,
      getParent: () => ({ goBack: jest.fn() }),
    },
    route: { key: 'root', name: 'SettingsRoot' },
  } as unknown as React.ComponentProps<typeof SettingsScreen>;

  it('links the privacy policy without an account', async () => {
    const ui = await open(<SettingsScreen {...props} />);
    expect(await ui.findByText('Privacy Policy')).toBeTruthy();
  });

  it('lists each section with a summary, and no switches or steppers of its own', async () => {
    const ui = await open(<SettingsScreen {...props} />);
    await waitFor(() =>
      expect(ui.getByText('Steps and activity')).toBeTruthy(),
    );
    for (const title of [
      'Food',
      'Weight',
      'Water',
      'Mood and stress',
      'Notes',
      'Medication',
      'Reminders',
      'Health data',
      'Units',
    ]) {
      expect(ui.getByText(title)).toBeTruthy();
    }
    // Only Units is set right here; everything else is a page away.
    expect(
      ui.UNSAFE_queryAllByProps({ accessibilityRole: 'switch' }),
    ).toHaveLength(0);
  });

  it('opens a section page', async () => {
    const ui = await open(<SettingsScreen {...props} />);
    await waitFor(() => expect(ui.getByText('Water')).toBeTruthy());
    fireEvent.press(ui.getByText('Water'));
    expect(mockNavigate).toHaveBeenCalledWith('WaterSettings');
  });

  it('keeps summaries in step with the settings', async () => {
    const ui = await open(<SettingsScreen {...props} />);
    await act(async () => update({ trackWater: false }));
    await waitFor(() =>
      expect(ui.getAllByText('Off').length).toBeGreaterThan(0),
    );
    await act(async () => update({ trackWater: true, waterGoalOz: 80 }));
    await waitFor(() => expect(ui.getByText('80 oz a day')).toBeTruthy());
  });
});

describe('Water settings page', () => {
  it('offers the reminder only while water is tracked', async () => {
    const ui = await open(<WaterSettingsScreen />);
    await act(async () => update({ trackWater: false }));
    await waitFor(() => expect(ui.getByText('Track water')).toBeTruthy());
    expect(ui.queryByText('Water reminder')).toBeNull();

    await act(async () => update({ trackWater: true }));
    await waitFor(() => expect(ui.getByText('Water reminder')).toBeTruthy());
  });
});

describe('Food settings page', () => {
  it('shows targets, check-ins and reminders only while food is tracked', async () => {
    const ui = await open(<FoodSettingsScreen />);
    await waitFor(() => expect(ui.getByText('Meal reminders')).toBeTruthy());

    await act(async () => fireEvent.press(ui.getByLabelText('Track food')));
    await waitFor(() => expect(ui.queryByText('Meal reminders')).toBeNull());
    expect(ui.queryByText('Calorie & macro targets')).toBeNull();
    expect(ui.getByText(/Meals you've logged are kept/)).toBeTruthy();
  });
});
