import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react-native';

import { createMemoryBackend } from '../../BackendContext';
import { ToastProvider } from '@shared/state/ToastContext';
import { ViewedDayProvider } from '@shared/state/ViewedDayContext';
import { dayKey } from '@shared/utils/date';
import { SettingsProvider, useSettings } from '../settings/SettingsContext';
import { WaypointsProvider, useWaypoints } from '../waypoints/WaypointsContext';
import { DigestionProvider, useDigestion } from './DigestionContext';

const today = dayKey();

async function setup() {
  const backend = createMemoryBackend();
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <ToastProvider>
      <SettingsProvider repo={backend.settings}>
        <WaypointsProvider repo={backend.waypoints}>
          <ViewedDayProvider>
            <DigestionProvider repo={backend.digestion}>
              {children}
            </DigestionProvider>
          </ViewedDayProvider>
        </WaypointsProvider>
      </SettingsProvider>
    </ToastProvider>
  );
  const hook = renderHook(
    () => ({
      digestion: useDigestion(),
      settings: useSettings(),
      points: useWaypoints(),
    }),
    { wrapper },
  );
  await waitFor(() => {
    expect(hook.result.current.digestion.ready).toBe(true);
    expect(hook.result.current.settings.ready).toBe(true);
  });
  return { ...hook, backend };
}

describe('DigestionProvider', () => {
  it('is off until it is turned on', async () => {
    const { result } = await setup();
    expect(result.current.digestion.enabled).toBe(false);
    await act(async () => {
      result.current.settings.updateSettings({ trackDigestion: true });
    });
    expect(result.current.digestion.enabled).toBe(true);
  });

  it('logs several a day, changes a rating, and removes one', async () => {
    const { result, backend } = await setup();
    await act(async () => {
      result.current.digestion.log(2);
    });
    await act(async () => {
      result.current.digestion.log(4);
    });
    expect(result.current.digestion.onDay.map((e) => e.rating)).toEqual([2, 4]);
    const [first, second] = result.current.digestion.onDay;
    await act(async () => {
      result.current.digestion.rate(first.id, 3);
      result.current.digestion.remove(second.id);
    });
    await waitFor(async () =>
      expect(
        (await backend.digestion.load(today, today)).map((e) => e.rating),
      ).toEqual([3]),
    );
  });

  it('refuses a rating off the scale', async () => {
    const { result } = await setup();
    let ok = true;
    await act(async () => {
      ok = result.current.digestion.log(6);
    });
    expect(ok).toBe(false);
    expect(result.current.digestion.onDay).toEqual([]);
  });

  it('earns no waypoints', async () => {
    const { result } = await setup();
    await act(async () => {
      result.current.settings.updateSettings({ trackDigestion: true });
    });
    const before = result.current.points.events.length;
    await act(async () => {
      result.current.digestion.log(5);
    });
    expect(result.current.points.events.length).toBe(before);
  });
});
