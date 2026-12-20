import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react-native';

import { ToastProvider } from '@shared/state/ToastContext';
import { addDays, dayKey } from '@shared/utils/date';
import { createMemorySickDaysRepository } from './sickDays.repository';
import { SickDaysProvider, useSickDays } from './SickDaysContext';
import { SickDayWindow } from './models/sickDayWindow';

const today = dayKey();
const yesterday = addDays(today, -1);

async function setup(repo = createMemorySickDaysRepository()) {
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <ToastProvider>
      <SickDaysProvider repo={repo}>{children}</SickDaysProvider>
    </ToastProvider>
  );
  const hook = renderHook(() => useSickDays(), { wrapper });
  await waitFor(() => expect(hook.result.current.ready).toBe(true));
  return { ...hook, repo };
}

describe('SickDaysProvider', () => {
  it('starts with no sick days', async () => {
    const { result } = await setup();
    expect(result.current.days.size).toBe(0);
    expect(result.current.todayIsSick).toBe(false);
  });

  it('loads the days already stored', async () => {
    const repo = createMemorySickDaysRepository();
    await repo.add(yesterday);
    const { result } = await setup(repo);
    expect(result.current.days.has(yesterday)).toBe(true);
    expect(result.current.todayIsSick).toBe(false);
  });

  it('marks today and yesterday sick, and saves them', async () => {
    const { result, repo } = await setup();
    await act(async () => {
      expect(result.current.markSick()).toBe(true);
      expect(result.current.markSick(yesterday)).toBe(true);
    });
    expect(result.current.todayIsSick).toBe(true);
    expect(result.current.days.has(yesterday)).toBe(true);
    expect((await repo.load(addDays(today, -5), today)).sort()).toEqual(
      [yesterday, today].sort(),
    );
  });

  it('marks a day up to a week back, but not further', async () => {
    const { result, repo } = await setup();
    const week = addDays(today, -SickDayWindow.BACK_DAYS);
    await act(async () => {
      expect(result.current.markSick(week)).toBe(true);
      expect(result.current.markSick(addDays(week, -1))).toBe(false);
    });
    expect(result.current.days.has(week)).toBe(true);
    expect(await repo.load(addDays(week, -3), today)).toEqual([week]);
  });

  it('refuses a day further ahead than keep going allows', async () => {
    const { result, repo } = await setup();
    await act(async () => {
      expect(
        result.current.markSick(addDays(today, SickDayWindow.AHEAD_DAYS + 1)),
      ).toBe(false);
    });
    expect(await repo.load(today, addDays(today, 10))).toEqual([]);
  });

  it('keeps going: marks the next few days ahead, up to the limit', async () => {
    const { result, repo } = await setup();
    await act(async () => {
      expect(result.current.keepSick(SickDayWindow.AHEAD_DAYS + 1)).toBe(false);
      expect(result.current.keepSick(2)).toBe(true);
    });
    expect((await repo.load(today, addDays(today, 10))).sort()).toEqual([
      addDays(today, 1),
      addDays(today, 2),
    ]);
    expect(result.current.todayIsSick).toBe(false);
  });

  it('marking twice keeps one day', async () => {
    const { result, repo } = await setup();
    await act(async () => {
      result.current.markSick();
      result.current.markSick();
    });
    expect(result.current.days.size).toBe(1);
    expect(await repo.load(today, today)).toEqual([today]);
  });

  it('undoes a sick day, and leaves an older one alone', async () => {
    const repo = createMemorySickDaysRepository();
    const old = addDays(today, -SickDayWindow.BACK_DAYS - 3);
    await repo.add(old);
    await repo.add(today);
    const { result } = await setup(repo);
    await act(async () => {
      result.current.unmarkSick(old);
      result.current.unmarkSick();
    });
    expect(result.current.todayIsSick).toBe(false);
    expect(result.current.days.has(old)).toBe(true);
    expect(await repo.load(today, today)).toEqual([]);
  });

  it('reloads from storage when another phone changed it', async () => {
    const { result, repo } = await setup();
    await repo.add(today);
    await act(async () => {
      await result.current.reload();
    });
    expect(result.current.todayIsSick).toBe(true);
  });
});
