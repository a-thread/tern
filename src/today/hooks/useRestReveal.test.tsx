import React from 'react';
import { act, renderHook } from '@testing-library/react-native';

import {
  ViewedDayProvider,
  useViewedDay,
} from '@shared/state/ViewedDayContext';
import { addDays, dayKey } from '@shared/utils/date';
import { useRestReveal } from './useRestReveal';

function setup(isRest: boolean) {
  return renderHook(
    ({ rest }: { rest: boolean }) => ({
      reveal: useRestReveal(rest, false),
      viewed: useViewedDay(),
    }),
    {
      initialProps: { rest: isRest },
      wrapper: ({ children }) => (
        <ViewedDayProvider>{children}</ViewedDayProvider>
      ),
    },
  );
}

describe('useRestReveal', () => {
  it('stays revealed while another day is looked at and back', () => {
    // Only today is a rest day, as the screen derives it from the viewed day.
    const { result } = renderHook(
      () => {
        const viewed = useViewedDay();
        return {
          reveal: useRestReveal(viewed.day === dayKey(), false),
          viewed,
        };
      },
      {
        wrapper: ({ children }) => (
          <ViewedDayProvider>{children}</ViewedDayProvider>
        ),
      },
    );
    expect(result.current.reveal.calm).toBe(true);
    act(() => result.current.reveal.reveal());
    expect(result.current.reveal.calm).toBe(false);

    act(() => result.current.viewed.setDay(addDays(dayKey(), -1)));
    act(() => result.current.viewed.showToday());
    expect(result.current.reveal.calm).toBe(false);
  });

  it('is calm again when the same day stops being calm and comes back', () => {
    const { result, rerender } = setup(true);
    act(() => result.current.reveal.reveal());
    rerender({ rest: false });
    rerender({ rest: true });
    expect(result.current.reveal.calm).toBe(true);
  });
});
