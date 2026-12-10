import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react-native';

import { AppProviders } from '../../AppProviders';
import { BackendProvider, createMemoryBackend } from '../../BackendContext';
import { createMemoryWeightRepository } from '../../domain/weight/weight.repository';
import { useWeight } from '../../domain/weight/WeightContext';
import { useSettings } from '../../domain/settings/SettingsContext';
import { ToastProvider } from '@shared/state/ToastContext';
import { dayKey } from '@shared/utils/date';
import { Frequency } from '@shared/models/frequency';
import { useWeightItems } from './useWeightItems';

jest.mock('../../RemindersSync', () => ({ RemindersSync: () => null }));

const today = dayKey();

async function setup() {
  const backend = {
    ...createMemoryBackend(),
    // Nothing weighed yet, so a weigh-in is due.
    weight: createMemoryWeightRepository([]),
  };
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <ToastProvider>
      <BackendProvider backend={backend}>
        <AppProviders>{children}</AppProviders>
      </BackendProvider>
    </ToastProvider>
  );
  const hook = renderHook(
    () => ({
      items: useWeightItems(),
      weight: useWeight(),
      settings: useSettings(),
    }),
    { wrapper },
  );
  await waitFor(() => expect(hook.result.current.weight.ready).toBe(true));
  await act(async () =>
    hook.result.current.settings.updateSettings({
      trackWeight: true,
      weighInFrequency: Frequency.Daily,
    }),
  );
  return hook;
}

type Items = ReturnType<typeof useWeightItems>;
const hasWeightRow = (items: Items) => items.some((i) => i.todo);
const doneTitle = (items: Items) => items.find((i) => i.done)?.done?.title;

describe('skipping the weigh-in', () => {
  it('moves it from Left to do to Today so far, and Undo puts it back', async () => {
    const { result } = await setup();
    expect(hasWeightRow(result.current.items)).toBe(true);
    expect(doneTitle(result.current.items)).toBeUndefined();

    await act(async () => result.current.weight.setWeighInSkipped(today, true));

    expect(hasWeightRow(result.current.items)).toBe(false);
    expect(doneTitle(result.current.items)).toBe('Skipped weigh-in');

    await act(async () =>
      result.current.weight.setWeighInSkipped(today, false),
    );

    expect(hasWeightRow(result.current.items)).toBe(true);
    expect(doneTitle(result.current.items)).toBeUndefined();
  });

  it('does not count as having weighed in', async () => {
    const { result } = await setup();
    await act(async () => result.current.weight.setWeighInSkipped(today, true));
    expect(doneTitle(result.current.items)).not.toBe('Weighed in');
  });
});

describe('with weight tracking off', () => {
  it('leaves a weigh-in logged today out of the day lists', async () => {
    const { result } = await setup();
    await act(async () => result.current.weight.addWeightEntry(160));
    expect(doneTitle(result.current.items)).toBe('Weighed in');

    await act(async () =>
      result.current.settings.updateSettings({ trackWeight: false }),
    );

    expect(doneTitle(result.current.items)).not.toBe('Weighed in');
    expect(hasWeightRow(result.current.items)).toBe(false);
  });
});
