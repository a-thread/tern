import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react-native';

import { ToastProvider } from '@shared/state/ToastContext';
import { addDays, dayKey } from '@shared/utils/date';
import { createMemoryUnwellDaysRepository } from './unwellDays.repository';
import { UnwellDaysProvider, useUnwellDays } from './UnwellDaysContext';
import { UnwellDayWindow } from './models/unwellDayWindow';

const today = dayKey();
const yesterday = addDays(today, -1);

async function setup(repo = createMemoryUnwellDaysRepository()) {
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <ToastProvider>
      <UnwellDaysProvider repo={repo}>{children}</UnwellDaysProvider>
    </ToastProvider>
  );
  const hook = renderHook(() => useUnwellDays(), { wrapper });
  await waitFor(() => expect(hook.result.current.ready).toBe(true));
  return { ...hook, repo };
}

describe('UnwellDaysProvider', () => {
  it('starts with no unwell days', async () => {
    const { result } = await setup();
    expect(result.current.days.size).toBe(0);
    expect(result.current.todayIsUnwell).toBe(false);
  });

  it('loads the days already stored', async () => {
    const repo = createMemoryUnwellDaysRepository();
    await repo.add(yesterday);
    const { result } = await setup(repo);
    expect(result.current.days.has(yesterday)).toBe(true);
    expect(result.current.todayIsUnwell).toBe(false);
  });

  it('reads back past 6 months, to the days behind the oldest energy estimate', async () => {
    // 24 weeks, then the estimate's 22 days, then an unwell day's 2 days after.
    const oldest = addDays(today, -(24 * 7 + 22 + 2));
    const repo = createMemoryUnwellDaysRepository();
    await repo.add(oldest);
    const { result } = await setup(repo);
    expect(result.current.days.has(oldest)).toBe(true);
  });

  it('marks today and yesterday unwell, and saves them', async () => {
    const { result, repo } = await setup();
    await act(async () => {
      expect(result.current.markUnwell()).toBe(true);
      expect(result.current.markUnwell(yesterday)).toBe(true);
    });
    expect(result.current.todayIsUnwell).toBe(true);
    expect(result.current.days.has(yesterday)).toBe(true);
    expect((await repo.load(addDays(today, -5), today)).sort()).toEqual(
      [yesterday, today].sort(),
    );
  });

  it('marks a day up to a week back, but not further', async () => {
    const { result, repo } = await setup();
    const week = addDays(today, -UnwellDayWindow.BACK_DAYS);
    await act(async () => {
      expect(result.current.markUnwell(week)).toBe(true);
      expect(result.current.markUnwell(addDays(week, -1))).toBe(false);
    });
    expect(result.current.days.has(week)).toBe(true);
    expect(await repo.load(addDays(week, -3), today)).toEqual([week]);
  });

  it('refuses a day further ahead than keep going allows', async () => {
    const { result, repo } = await setup();
    await act(async () => {
      expect(
        result.current.markUnwell(
          addDays(today, UnwellDayWindow.AHEAD_DAYS + 1),
        ),
      ).toBe(false);
    });
    expect(await repo.load(today, addDays(today, 10))).toEqual([]);
  });

  it('keeps going: marks the next few days ahead, up to the limit', async () => {
    const { result, repo } = await setup();
    await act(async () => {
      expect(result.current.keepUnwell(UnwellDayWindow.AHEAD_DAYS + 1)).toBe(
        false,
      );
      expect(result.current.keepUnwell(2)).toBe(true);
    });
    expect((await repo.load(today, addDays(today, 10))).sort()).toEqual([
      addDays(today, 1),
      addDays(today, 2),
    ]);
    expect(result.current.todayIsUnwell).toBe(false);
  });

  it('marking twice keeps one day', async () => {
    const { result, repo } = await setup();
    await act(async () => {
      result.current.markUnwell();
      result.current.markUnwell();
    });
    expect(result.current.days.size).toBe(1);
    expect(await repo.load(today, today)).toEqual([today]);
  });

  it('undoes an unwell day, and leaves an older one alone', async () => {
    const repo = createMemoryUnwellDaysRepository();
    const old = addDays(today, -UnwellDayWindow.BACK_DAYS - 3);
    await repo.add(old);
    await repo.add(today);
    const { result } = await setup(repo);
    await act(async () => {
      result.current.unmarkUnwell(old);
      result.current.unmarkUnwell();
    });
    expect(result.current.todayIsUnwell).toBe(false);
    expect(result.current.days.has(old)).toBe(true);
    expect(await repo.load(today, today)).toEqual([]);
  });

  it('reloads from storage when another phone changed it', async () => {
    const { result, repo } = await setup();
    await repo.add(today);
    await act(async () => {
      await result.current.reload();
    });
    expect(result.current.todayIsUnwell).toBe(true);
  });
});
