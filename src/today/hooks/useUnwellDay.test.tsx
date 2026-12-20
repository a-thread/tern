import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react-native';

import {
  ViewedDayProvider,
  useViewedDay,
} from '@shared/state/ViewedDayContext';
import { addDays, dayKey } from '@shared/utils/date';
import { UnwellDayWindow } from '@/domain/unwell-days/models/unwellDayWindow';
import { createMemoryUnwellDaysRepository } from '@/domain/unwell-days/unwellDays.repository';
import {
  UnwellDaysProvider,
  useUnwellDays,
} from '@/domain/unwell-days/UnwellDaysContext';
import { useUnwellDay } from './useUnwellDay';

const today = dayKey();

async function setup() {
  const hook = renderHook(
    () => ({
      unwell: useUnwellDay(),
      viewed: useViewedDay(),
      days: useUnwellDays(),
    }),
    {
      wrapper: ({ children }) => (
        <ViewedDayProvider>
          <UnwellDaysProvider repo={createMemoryUnwellDaysRepository()}>
            {children}
          </UnwellDaysProvider>
        </ViewedDayProvider>
      ),
    },
  );
  await waitFor(() => expect(hook.result.current.days.ready).toBe(true));
  return hook;
}

describe('useUnwellDay', () => {
  it('can edit today and a week back, not a day earlier', async () => {
    const { result } = await setup();
    expect(result.current.unwell.canEdit).toBe(true);

    act(() =>
      result.current.viewed.setDay(addDays(today, -UnwellDayWindow.BACK_DAYS)),
    );
    expect(result.current.unwell.canEdit).toBe(true);

    act(() =>
      result.current.viewed.setDay(
        addDays(today, -UnwellDayWindow.BACK_DAYS - 1),
      ),
    );
    expect(result.current.unwell.canEdit).toBe(false);
  });

  it('cannot edit a day ahead', async () => {
    const { result } = await setup();
    act(() => result.current.viewed.setDay(addDays(today, 1)));
    expect(result.current.unwell.canEdit).toBe(false);
  });

  it('marks and clears the viewed day', async () => {
    const { result } = await setup();
    act(() => result.current.unwell.mark());
    await waitFor(() => expect(result.current.unwell.isUnwell).toBe(true));
    act(() => result.current.unwell.clear());
    await waitFor(() => expect(result.current.unwell.isUnwell).toBe(false));
  });

  it('marks tomorrow too', async () => {
    const { result } = await setup();
    act(() => result.current.unwell.keepTomorrow());
    await waitFor(() =>
      expect(result.current.unwell.tomorrowMarked).toBe(true),
    );
  });
});
