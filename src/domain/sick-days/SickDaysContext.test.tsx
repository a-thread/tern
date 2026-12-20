import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react-native';

import { ToastProvider } from '@shared/state/ToastContext';
import { addDays, dayKey } from '@shared/utils/date';
import { createMemorySickDaysRepository } from './sickDays.repository';
import { SickDaysProvider, useSickDays } from './SickDaysContext';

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

  it('refuses a day before yesterday, or one to come', async () => {
    const { result, repo } = await setup();
    await act(async () => {
      expect(result.current.markSick(addDays(today, -2))).toBe(false);
      expect(result.current.markSick(addDays(today, 1))).toBe(false);
    });
    expect(result.current.days.size).toBe(0);
    expect(await repo.load(addDays(today, -5), addDays(today, 5))).toEqual([]);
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
    const old = addDays(today, -4);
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
