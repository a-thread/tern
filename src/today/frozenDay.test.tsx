import { act, renderHook } from '@testing-library/react-native';

import { DayState } from '@shared/models/dayState';
import { useFrozenDay } from './hooks/useFrozenDay';

let mockDay = 'mon';
const mockDays = [
  { day: 'mon', state: DayState.Goal },
  { day: 'tue', state: DayState.Frozen },
  { day: 'wed', state: DayState.Frozen },
  { day: 'thu', state: DayState.Rest },
];
jest.mock('@shared/state/ViewedDayContext', () => ({
  useViewedDay: () => ({ day: mockDay }),
}));
jest.mock('../domain/activity/ActivityContext', () => ({
  useActivity: () => ({ days: mockDays }),
}));

describe('useFrozenDay', () => {
  const open = () => {
    mockDay = 'mon';
    const hook = renderHook(() => useFrozenDay());
    const view = (day: string) => {
      mockDay = day;
      hook.rerender({});
      return hook.result.current;
    };
    return { hook, view };
  };

  it('flies the tern in when a frozen day is opened', () => {
    const { view } = open();
    expect(view('tue')).toMatchObject({ showScene: true, entrance: true });
  });

  it('keeps the frozen day on screen while the tern leaves, then clears it', () => {
    const { hook, view } = open();
    view('tue');
    const leaving = view('mon');
    expect(leaving).toMatchObject({ showScene: true, leaving: true });
    expect(leaving.record?.day).toBe('tue');
    act(() => leaving.finishLeaving());
    expect(hook.result.current.showScene).toBe(false);
  });

  it('stays put from one frozen day to the next', () => {
    const { view } = open();
    view('tue');
    const next = view('wed');
    expect(next).toMatchObject({ entrance: true, leaving: false });
    expect(next.record?.day).toBe('wed');
  });

  it('gives way at once to a rest day', () => {
    const { view } = open();
    view('tue');
    expect(view('thu').showScene).toBe(false);
  });
});
