import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react-native';

import { createMemoryBackend, type Backend } from '../../BackendContext';
import { ToastProvider } from '@shared/state/ToastContext';
import {
  ViewedDayProvider,
  useViewedDay,
} from '@shared/state/ViewedDayContext';
import { addDays, dayKey, parseDayKey } from '@shared/utils/date';
import { SettingsProvider, useSettings } from '../settings/SettingsContext';
import { WaypointsProvider, useWaypoints } from '../waypoints/WaypointsContext';
import { MedicationProvider, useMedication } from './MedicationContext';
import { Frequency } from '@shared/models/frequency';
import { newMedication } from '../settings/models/medication';
import { WaypointSource } from '../waypoints/models/waypoint';

const today = dayKey();
const vitaminD = newMedication('Vitamin D', 'med-d');
const iron = newMedication('Iron', 'med-iron');

async function setup(backend: Backend = createMemoryBackend()) {
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <ToastProvider>
      <SettingsProvider repo={backend.settings}>
        <WaypointsProvider repo={backend.waypoints}>
          <ViewedDayProvider>
            <MedicationProvider repo={backend.medication}>
              {children}
            </MedicationProvider>
          </ViewedDayProvider>
        </WaypointsProvider>
      </SettingsProvider>
    </ToastProvider>
  );
  const hook = renderHook(
    () => ({
      viewed: useViewedDay(),
      meds: useMedication(),
      settings: useSettings(),
      points: useWaypoints(),
    }),
    { wrapper },
  );
  await waitFor(() => {
    expect(hook.result.current.meds.ready).toBe(true);
    expect(hook.result.current.settings.ready).toBe(true);
    expect(hook.result.current.points.ready).toBe(true);
  });
  return { ...hook, backend };
}

const track = async (
  result: { current: { settings: ReturnType<typeof useSettings> } },
  ...meds: (typeof vitaminD)[]
) =>
  act(async () => {
    result.current.settings.updateSettings({ medications: meds });
  });

const weekdayToday = parseDayKey(today).getDay() + 1; // 1 = Sunday … 7 = Saturday
const otherWeekday = (weekdayToday % 7) + 1;

describe('MedicationProvider', () => {
  it('calls nothing due when the doses couldn’t be read, so none is taken twice', async () => {
    const backend = createMemoryBackend();
    backend.medication.load = () => Promise.reject(new Error('unreadable'));
    const { result } = await setup(backend);
    await track(result, vitaminD);
    expect(result.current.meds.due).toEqual([]);
    expect(result.current.meds.taken).toEqual([]);
  });

  it('earns a waypoint once everything due is taken, and takes it back if one is unmarked', async () => {
    const { result } = await setup();
    await track(result, vitaminD, iron);
    const before = result.current.points.waypoints;

    await act(async () => result.current.meds.setTaken('med-d', true));
    expect(result.current.points.waypoints).toBe(before); // one still to take

    await act(async () => result.current.meds.setTaken('med-iron', true));
    await waitFor(() =>
      expect(result.current.points.waypoints).toBe(before + 10),
    );

    await act(async () => result.current.meds.setTaken('med-iron', false));
    await waitFor(() => expect(result.current.points.waypoints).toBe(before));
  });

  it('earns nothing with no medication tracked', async () => {
    const { result } = await setup();
    expect(result.current.meds.medications).toEqual([]);
    expect(
      result.current.points.events.some(
        (e) => e.source === WaypointSource.Medication,
      ),
    ).toBe(false);
  });

  it('a weekly medication is due only on its weekday', async () => {
    const { result } = await setup();
    const onToday = {
      ...newMedication('Weekly today', 'w1'),
      frequency: Frequency.Weekly,
      weekday: weekdayToday,
    };
    const another = {
      ...newMedication('Weekly other', 'w2'),
      frequency: Frequency.Weekly,
      weekday: otherWeekday,
    };
    await track(result, onToday, another, vitaminD);
    expect(result.current.meds.due.map((m) => m.id).sort()).toEqual([
      'med-d',
      'w1',
    ]);
    expect(result.current.meds.medications).toHaveLength(3);
  });

  it('has nothing to show until a medication is added', async () => {
    const { result } = await setup();
    expect(result.current.meds.medications).toEqual([]);
    expect(result.current.meds.due).toEqual([]);
    expect(result.current.meds.taken).toEqual([]);
  });

  it('lists a new medication as due, then taken once marked, and stores the dose', async () => {
    const { result, backend } = await setup();
    await track(result, vitaminD, iron);
    // Both are due at the default time, so they fall back to alphabetical order.
    expect(result.current.meds.due.map((m) => m.id)).toEqual([
      'med-iron',
      'med-d',
    ]);

    await act(async () => {
      result.current.meds.setTaken('med-d', true);
    });
    expect(result.current.meds.due.map((m) => m.id)).toEqual(['med-iron']);
    expect(result.current.meds.taken.map((m) => m.id)).toEqual(['med-d']);
    expect(await backend.medication.load(today, today)).toEqual([
      { medicationId: 'med-d', day: today },
    ]);
  });

  it('marking taken again is harmless, and undoing puts it back to due', async () => {
    const { result, backend } = await setup();
    await track(result, vitaminD);
    await act(async () => {
      result.current.meds.setTaken('med-d', true);
      result.current.meds.setTaken('med-d', true);
    });
    expect(await backend.medication.load(today, today)).toHaveLength(1);

    await act(async () => {
      result.current.meds.setTaken('med-d', false);
    });
    expect(result.current.meds.due.map((m) => m.id)).toEqual(['med-d']);
    expect(await backend.medication.load(today, today)).toEqual([]);
  });

  it("picks up today's saved doses on load", async () => {
    const backend = createMemoryBackend();
    await backend.medication.take('med-d', today);
    await backend.medication.take('med-d', '2000-01-01'); // another day: ignored
    const { result } = await setup(backend);
    await track(result, vitaminD);
    expect(result.current.meds.taken.map((m) => m.id)).toEqual(['med-d']);
  });

  it('ignores doses of a medication that no longer exists', async () => {
    const backend = createMemoryBackend();
    await backend.medication.take('deleted-med', today);
    const { result } = await setup(backend);
    await track(result, vitaminD);
    expect(result.current.meds.taken).toEqual([]);
    expect(result.current.meds.due.map((m) => m.id)).toEqual(['med-d']);
  });

  it('removing a medication drops it from settings and forgets its doses', async () => {
    const { result, backend } = await setup();
    await track(result, vitaminD, iron);
    await act(async () => {
      result.current.meds.setTaken('med-d', true);
    });
    await act(async () => {
      result.current.meds.removeMedication('med-d');
    });
    expect(
      result.current.settings.settings.medications.map((m) => m.id),
    ).toEqual(['med-iron']);
    await waitFor(async () =>
      expect(await backend.medication.load(today, today)).toEqual([]),
    );
  });

  it('reverts the mark and tells the person when saving fails', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const backend = createMemoryBackend();
    backend.medication.take = async () => {
      throw new Error('offline');
    };
    const { result } = await setup(backend);
    await track(result, vitaminD);

    await act(async () => {
      result.current.meds.setTaken('med-d', true);
    });
    // Optimistic at first, then rolled back to what the database really has.
    await waitFor(() => expect(result.current.meds.taken).toEqual([]));
    expect(result.current.meds.due.map((m) => m.id)).toEqual(['med-d']);
    warn.mockRestore();
  });

  describe('on yesterday', () => {
    const yesterday = addDays(today, -1);
    // Tracked since before yesterday, so it was due then.
    const longTaken = { ...vitaminD, since: addDays(today, -30) };

    it("lists what was due, logs the dose to yesterday and earns yesterday's waypoint", async () => {
      const { result, backend } = await setup();
      await track(result, longTaken);
      await act(async () => result.current.viewed.setDay(yesterday));
      await waitFor(() =>
        expect(result.current.meds.due.map((m) => m.id)).toEqual(['med-d']),
      );
      const before = result.current.points.waypoints;

      await act(async () => result.current.meds.setTaken('med-d', true));
      expect(result.current.meds.taken.map((m) => m.id)).toEqual(['med-d']);
      expect(result.current.meds.due).toEqual([]);
      expect([...result.current.meds.takenToday]).toEqual([]);
      expect(await backend.medication.load(yesterday, today)).toEqual([
        { medicationId: 'med-d', day: yesterday },
      ]);
      await waitFor(() =>
        expect(result.current.points.waypoints).toBe(before + 10),
      );
      expect(
        (await backend.waypoints.history()).filter(
          (e) => e.day === yesterday && e.source === WaypointSource.Medication,
        ),
      ).toHaveLength(1);
      expect(result.current.points.celebrations).toMatchObject([
        { day: yesterday, source: WaypointSource.Medication },
      ]);

      await act(async () => result.current.meds.setTaken('med-d', false));
      expect(await backend.medication.load(yesterday, today)).toEqual([]);
      await waitFor(() => expect(result.current.points.waypoints).toBe(before));
    });

    it("doesn't touch today's medication waypoint when yesterday is caught up on", async () => {
      const { result } = await setup();
      await track(result, longTaken);
      await act(async () => result.current.meds.setTaken('med-d', true));
      await waitFor(() =>
        expect(
          result.current.points.events.some(
            (e) => e.day === today && e.source === WaypointSource.Medication,
          ),
        ).toBe(true),
      );
      const before = result.current.points.waypoints;

      await act(async () => result.current.viewed.setDay(yesterday));
      await act(async () => result.current.meds.setTaken('med-d', true));
      await waitFor(() =>
        expect(result.current.points.waypoints).toBe(before + 10),
      );
    });

    it("keeps today's doses while yesterday is shown", async () => {
      const backend = createMemoryBackend();
      await backend.medication.take('med-d', today);
      const { result } = await setup(backend);
      await track(result, longTaken);
      await act(async () => result.current.viewed.setDay(yesterday));
      await waitFor(() =>
        expect(result.current.meds.due.map((m) => m.id)).toEqual(['med-d']),
      );
      expect([...result.current.meds.takenToday]).toEqual(['med-d']);
    });

    it('leaves out a medication added today, but lists one from before start days were kept', async () => {
      const { result } = await setup();
      const older = { ...iron, since: undefined };
      await track(result, vitaminD, older); // vitaminD is added today
      await act(async () => result.current.viewed.setDay(yesterday));
      await waitFor(() =>
        expect(result.current.meds.due.map((m) => m.id)).toEqual(['med-iron']),
      );
    });
  });

  it('refuses changes before yesterday', async () => {
    const { result, backend } = await setup();
    await track(result, vitaminD);
    const older = addDays(today, -3);
    await act(async () => result.current.viewed.setDay(older));
    await act(async () => result.current.meds.setTaken('med-d', true));
    expect(result.current.meds.taken).toEqual([]);
    expect(await backend.medication.load(older, today)).toEqual([]);
  });
});
