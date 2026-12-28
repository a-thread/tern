import { addDays, parseDayKey } from '@shared/utils/date';
import {
  manualTimes,
  SleepSource,
  type SleepNight,
} from '@/domain/sleep/models/sleepNight';
import { sleepMoodContrast } from './sleepMoodContrast';

/** Waking at 6 am, or a nap from 2 pm when it's under an hour. */
const asleep = (day: string, hours: number) => {
  const from = parseDayKey(day);
  from.setHours(hours < 1 ? 14 : 6 - hours);
  const to = new Date(from.getTime() + hours * 3_600_000);
  return manualTimes(from.toISOString(), to.toISOString());
};

/** Days in a row, each `[hours asleep or null, mood]`. */
function days(list: [number | null, number][]) {
  const nights: Record<string, SleepNight> = {};
  const moods = list.map(([hours, mood], i) => {
    const day = addDays('2026-11-01', i);
    nights[day] = {
      day,
      times: hours === null ? null : asleep(day, hours),
      rating: null,
      source: SleepSource.HealthKit,
    };
    return { day, mood };
  });
  return sleepMoodContrast(nights, moods);
}
const times = (n: number, hours: number | null, mood: number) =>
  Array.from({ length: n }, (): [number | null, number] => [hours, mood]);

describe('sleepMoodContrast', () => {
  it('compares mood after nights under 6 hours with longer ones', () => {
    expect(days([...times(4, 5, 5), ...times(10, 6, 7)])).toEqual({
      short: 5,
      longer: 7,
      nights: 14,
    });
  });

  it('says nothing without 14 nights, or 4 of each kind', () => {
    expect(days([...times(4, 5, 5), ...times(9, 8, 7)])).toBeNull();
    expect(days([...times(3, 5, 5), ...times(12, 8, 7)])).toBeNull();
    // A rating alone has no length to compare.
    expect(
      days([...times(4, 5, 5), ...times(9, 8, 7), ...times(3, null, 7)]),
    ).toBeNull();
  });

  it('leaves naps out', () => {
    expect(days([...times(4, 0.5, 5), ...times(12, 8, 7)])).toBeNull();
  });

  it('says nothing when the two barely differ', () => {
    expect(
      days([...times(5, 5, 6), ...times(5, 8, 6), ...times(5, 8, 7)]),
    ).toBeNull();
  });
});
