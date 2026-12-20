import React from 'react';
import { act, renderHook } from '@testing-library/react-native';

import { createMemoryBackend } from '../../BackendContext';
import { ToastProvider } from '../state/ToastContext';
import { ActivityProvider } from '../../domain/activity/ActivityContext';
import { FoodProvider } from '../../domain/food/FoodContext';
import { WaypointsProvider } from '../../domain/waypoints/WaypointsContext';
import { MovementProvider } from '../../domain/movement/MovementContext';
import { SettingsProvider } from '../../domain/settings/SettingsContext';
import { SleepProvider } from '../../domain/sleep/SleepContext';
import { createMemorySleepReader } from '../../domain/sleep/sleep.health';
import { useConnectHealth } from './useConnectHealth';
import { UnwellDaysProvider } from '../../domain/unwell-days/UnwellDaysContext';
import { createMemoryUnwellDaysRepository } from '../../domain/unwell-days/unwellDays.repository';

it('asks for sleep along with steps when Connect is pressed', async () => {
  const backend = createMemoryBackend();
  const reader = createMemorySleepReader();
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <ToastProvider>
      <SettingsProvider repo={backend.settings}>
        <WaypointsProvider repo={backend.waypoints}>
          <FoodProvider repo={backend.food}>
            <MovementProvider repo={backend.movement}>
              <UnwellDaysProvider repo={createMemoryUnwellDaysRepository()}>
                <ActivityProvider
                  steps={backend.steps}
                  restDays={backend.restDays}
                >
                  <SleepProvider repo={backend.sleep} reader={reader}>
                    {children}
                  </SleepProvider>
                </ActivityProvider>
              </UnwellDaysProvider>
            </MovementProvider>
          </FoodProvider>
        </WaypointsProvider>
      </SettingsProvider>
    </ToastProvider>
  );
  const { result } = renderHook(() => useConnectHealth(), { wrapper });
  await act(async () => {});
  await act(async () => {
    await result.current.requestAccess();
  });
  expect(reader.asked).toBe(1);
});
