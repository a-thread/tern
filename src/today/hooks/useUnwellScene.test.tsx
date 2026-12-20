import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react-native';

import { ViewedDayProvider } from '@shared/state/ViewedDayContext';
import { dayKey } from '@shared/utils/date';
import {
  UnwellDaysProvider,
  useUnwellDays,
} from '@/domain/unwell-days/UnwellDaysContext';
import { createMemoryUnwellDaysRepository } from '@/domain/unwell-days/unwellDays.repository';
import { useUnwellScene } from './useUnwellScene';

async function setup(alreadyUnwell = false) {
  const repo = createMemoryUnwellDaysRepository();
  if (alreadyUnwell) await repo.add(dayKey());
  const hook = renderHook(
    () => ({ scene: useUnwellScene(), days: useUnwellDays() }),
    {
      wrapper: ({ children }) => (
        <ViewedDayProvider>
          <UnwellDaysProvider repo={repo}>{children}</UnwellDaysProvider>
        </ViewedDayProvider>
      ),
    },
  );
  await waitFor(() => expect(hook.result.current.days.ready).toBe(true));
  return hook;
}

describe('useUnwellScene', () => {
  it('flies in when the day is marked here, and takes off when cleared', async () => {
    const { result } = await setup();
    expect(result.current.scene.showScene).toBe(false);

    act(() => result.current.scene.mark());
    await waitFor(() => expect(result.current.scene.showScene).toBe(true));
    expect(result.current.scene.entrance).toBe(true);

    act(() => result.current.scene.clear());
    await waitFor(() => expect(result.current.scene.isUnwell).toBe(false));
    expect(result.current.scene.leaving).toBe(true);
    expect(result.current.scene.showScene).toBe(true); // until it has gone

    act(() => result.current.scene.finishLeaving());
    expect(result.current.scene.showScene).toBe(false);
  });

  it('is already settled when the day was marked before', async () => {
    const { result } = await setup(true);
    await waitFor(() => expect(result.current.scene.isUnwell).toBe(true));
    expect(result.current.scene.showScene).toBe(true);
    expect(result.current.scene.entrance).toBe(false);
  });
});
