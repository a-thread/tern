import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';

import { SafeAreaProvider } from 'react-native-safe-area-context';

import { createMemoryBackend } from '@/BackendContext';
import { ToastProvider } from '@shared/state/ToastContext';
import { SettingsProvider } from '@/domain/settings/SettingsContext';
import { MacrosTab } from './MacrosTab';

const metrics = {
  frame: { x: 0, y: 0, width: 360, height: 800 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

async function open(saved?: Record<string, unknown>) {
  const backend = createMemoryBackend();
  if (saved) await backend.settings.save(saved as never);
  const ui = render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ToastProvider>
        <SettingsProvider repo={backend.settings}>
          <MacrosTab />
        </SettingsProvider>
      </ToastProvider>
    </SafeAreaProvider>,
  );
  await act(async () => {}); // let the first load settle
  return { ...ui, backend };
}

describe('MacrosTab fiber', () => {
  it('includes fiber from the start, its minimum set from the calorie target', async () => {
    const ui = await open();
    // 2,100 calories at 14 g per 1,000.
    expect(ui.getByText('29 g')).toBeTruthy();
    expect(ui.getByText(/^Set from your calorie target/)).toBeTruthy();
    expect(ui.queryByText('Follow my calorie target')).toBeNull();
    await act(async () => fireEvent.press(ui.getByLabelText('Include fiber')));
    expect(ui.queryByText('29 g')).toBeNull();
  });

  it('keeps a minimum stepped by hand, until told to follow calories again', async () => {
    const ui = await open();
    await act(async () =>
      fireEvent.press(ui.getByLabelText('Raise the fiber minimum')),
    );
    expect(ui.getByText('30 g')).toBeTruthy();
    expect((await ui.backend.settings.load())?.fiberMinimum).toBe(30);
    expect(ui.queryByText(/^Set from your calorie target/)).toBeNull();

    await act(async () =>
      fireEvent.press(ui.getByText('Follow my calorie target')),
    );
    expect(ui.getByText('29 g')).toBeTruthy();
    expect((await ui.backend.settings.load())?.fiberMinimum).toBeNull();
  });

  it('names the guideline, not a hidden calorie target, while calories are off', async () => {
    const ui = await open({ trackCalories: false, calorieTarget: 2000 });
    expect(ui.getByText('28 g')).toBeTruthy();
    expect(ui.queryByText(/calorie target/)).toBeNull();
    expect(ui.getByText(/^The usual guideline/)).toBeTruthy();
    await act(async () =>
      fireEvent.press(ui.getByLabelText('Lower the fiber minimum')),
    );
    expect(ui.getByText('Use the usual guideline')).toBeTruthy();
  });
});
