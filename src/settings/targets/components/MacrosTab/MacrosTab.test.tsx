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

async function open() {
  const backend = createMemoryBackend();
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
  it('offers a minimum only once fiber is included', async () => {
    const ui = await open();
    expect(ui.queryByLabelText('A daily minimum')).toBeNull();
    await act(async () => fireEvent.press(ui.getByLabelText('Include fiber')));
    expect(ui.getByLabelText('A daily minimum')).toBeTruthy();
    expect(ui.queryByText('25 g')).toBeNull();
  });

  it('starts a minimum at 25 g and steps it by a gram', async () => {
    const ui = await open();
    await act(async () => fireEvent.press(ui.getByLabelText('Include fiber')));
    await act(async () =>
      fireEvent.press(ui.getByLabelText('A daily minimum')),
    );
    expect(ui.getByText('25 g')).toBeTruthy();
    await act(async () =>
      fireEvent.press(ui.getByLabelText('Raise the fiber minimum')),
    );
    expect(ui.getByText('26 g')).toBeTruthy();
    expect((await ui.backend.settings.load())?.fiberMinimum).toBe(26);
  });
});
