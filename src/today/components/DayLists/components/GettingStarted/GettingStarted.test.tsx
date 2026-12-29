import React from 'react';
import { Platform } from 'react-native';
import { act, render } from '@testing-library/react-native';

import { createMemoryBackend } from '@/BackendContext';
import { ToastProvider } from '@shared/state/ToastContext';
import { ViewedDayProvider } from '@shared/state/ViewedDayContext';
import { SettingsProvider } from '@/domain/settings/SettingsContext';
import { WaypointsProvider } from '@/domain/waypoints/WaypointsContext';
import { MovementProvider } from '@/domain/movement/MovementContext';
import { ActivityProvider } from '@/domain/activity/ActivityContext';
import { createUnavailableStepsRepository } from '@/domain/activity/steps.repository';
import { createMemoryHealthAppRepository } from '@/domain/health/healthApp.repository';
import { HealthAppState } from '@/domain/health/models/healthAppState';
import { Onboarding } from '@/domain/settings/models/onboarding';
import { GettingStarted } from './GettingStarted';
import { UnwellDaysProvider } from '@/domain/unwell-days/UnwellDaysContext';
import { createMemoryUnwellDaysRepository } from '@/domain/unwell-days/unwellDays.repository';

jest.mock('@/navigation/useAppNavigation', () => ({
  useRootNavigation: () => ({ navigate: jest.fn() }),
}));

async function open(app: HealthAppState) {
  const backend = createMemoryBackend();
  const ui = render(
    <ToastProvider>
      <SettingsProvider
        repo={{
          load: async () => ({
            onboarding: { ...Onboarding.NEW, wizardDone: true },
          }),
          save: async () => {},
          hasLoggedAnything: async () => true,
        }}
      >
        <ViewedDayProvider>
          <WaypointsProvider repo={backend.waypoints}>
            <MovementProvider repo={backend.movement}>
              <UnwellDaysProvider repo={createMemoryUnwellDaysRepository()}>
                <ActivityProvider
                  steps={createUnavailableStepsRepository()}
                  restDays={backend.restDays}
                  healthApp={createMemoryHealthAppRepository(app)}
                >
                  <GettingStarted />
                </ActivityProvider>
              </UnwellDaysProvider>
            </MovementProvider>
          </WaypointsProvider>
        </ViewedDayProvider>
      </SettingsProvider>
    </ToastProvider>,
  );
  await act(async () => {}); // let the first load settle
  return ui;
}

describe('Getting started', () => {
  beforeEach(() => {
    jest.replaceProperty(Platform, 'OS', 'android');
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('says Install or Update when Health Connect needs it, not Connect', async () => {
    (await open(HealthAppState.NotInstalled)).getByText(
      'Install Health Connect',
    );
    (await open(HealthAppState.NeedsUpdate)).getByText('Update Health Connect');
  });

  it('leaves the row out where there is no health app at all', async () => {
    const { queryByText } = await open(HealthAppState.Unavailable);
    expect(queryByText(/Health Connect/)).toBeNull();
  });
});
