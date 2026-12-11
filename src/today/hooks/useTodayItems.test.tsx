import React, { type ReactElement } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react-native';

import { AppProviders } from '../../AppProviders';
import { BackendProvider, createMemoryBackend } from '../../BackendContext';
import { createMemoryFoodRepository } from '../../domain/food/food.repository';
import { createMemoryWeightRepository } from '../../domain/weight/weight.repository';
import { useSettings } from '../../domain/settings/SettingsContext';
import { useMedication } from '../../domain/medication/MedicationContext';
import { ToastProvider } from '@shared/state/ToastContext';
import { Frequency } from '@shared/models/frequency';
import { formatMinutes } from '../../domain/settings/models/reminderPlan';
import { useTodayItems } from './useTodayItems';

jest.mock('../../RemindersSync', () => ({ RemindersSync: () => null }));

const med = (id: string, at: number) => ({
  id,
  name: id,
  at,
  frequency: Frequency.Daily,
  weekday: 1,
  remind: false,
});

async function setup() {
  const backend = {
    ...createMemoryBackend(),
    food: createMemoryFoodRepository([]),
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
      items: useTodayItems(),
      settings: useSettings(),
      meds: useMedication(),
    }),
    { wrapper },
  );
  await waitFor(() => expect(hook.result.current.meds.ready).toBe(true));
  await act(async () =>
    hook.result.current.settings.updateSettings({
      trackFood: true,
      trackWeight: true,
      weighInFrequency: Frequency.Daily,
      trackWater: true,
      trackMood: true,
      medications: [med('Iron', 1200), med('Vitamin D', 480)],
    }),
  );
  return hook;
}

const todoKeys = (items: ReturnType<typeof useTodayItems>) =>
  items.filter((i) => i.todo).map((i) => i.key);
const doneKeys = (items: ReturnType<typeof useTodayItems>) =>
  items.filter((i) => i.done).map((i) => i.key);

describe('useTodayItems', () => {
  it('orders Left to do by tracker: meals, weight, water, check-in, then each medication by when it is due', async () => {
    const { result } = await setup();
    await waitFor(() =>
      expect(todoKeys(result.current.items)).toEqual([
        'meals',
        'weight',
        'water',
        'check-in',
        'medication-Vitamin D',
        'medication-Iron',
      ]),
    );
  });

  it('keeps the same order once rows move to done', async () => {
    const { result } = await setup();
    await waitFor(() => expect(todoKeys(result.current.items)).toHaveLength(6));
    await act(async () => result.current.meds.setTaken('Iron', true));
    expect(todoKeys(result.current.items)).toEqual([
      'meals',
      'weight',
      'water',
      'check-in',
      'medication-Vitamin D',
    ]);
    // The sample steps may have reached the goal, which sorts last.
    expect(doneKeys(result.current.items).at(0)).toBe('medication-Iron');
  });

  it('asks for each medication by name and due time, with a labelled Mark taken button', async () => {
    const { result } = await setup();
    await waitFor(() => expect(todoKeys(result.current.items)).toHaveLength(6));
    const vitaminD = result.current.items.find(
      (i) => i.key === 'medication-Vitamin D',
    )?.todo;
    expect(vitaminD).toMatchObject({
      title: 'Take Vitamin D',
      sub: `Due ${formatMinutes(480)}`,
    });
    const button = vitaminD?.right as ReactElement<{
      label: string;
      accessibilityLabel: string;
    }>;
    expect(button.props.label).toBe('Mark taken');
    expect(button.props.accessibilityLabel).toBe(
      `Mark Vitamin D due ${formatMinutes(480)} taken`,
    );
  });
});
