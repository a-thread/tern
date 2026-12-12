import { addDays, parseDayKey } from '@shared/utils/date';
import { manualTimes, SleepSource, type SleepNight } from './sleepNight';
import { usualSleepHours } from './usualSleepHours';

const TODAY = '2026-11-30';

/** One night a day up to `last`, each `[bedtime hour, hours in bed]`. */
function hours(
  list: [number, number][],
  { last = TODAY, movedOn }: { last?: string; movedOn?: string } = {},
) {
  const nights: Record<string, SleepNight> = {};
  list.forEach(([bed, length], i) => {
    const day = addDays(last, -i);
    const start = parseDayKey(bed + length > 24 ? addDays(day, -1) : day);
    start.setMinutes(bed * 60);
    const end = new Date(start.getTime() + length * 3_600_000);
    nights[day] = {
      day,
      times: manualTimes(start.toISOString(), end.toISOString()),
      rating: null,
      source: SleepSource.HealthKit,
    };
  });
  return usualSleepHours(nights, TODAY, movedOn);
}
const times = (n: number, night: [number, number]) =>
  Array.from({ length: n }, () => night);

describe('usualSleepHours', () => {
  it('rounds to a quarter hour, across midnight too', () => {
    expect(hours(times(7, [23.95, 7.2]))).toEqual({ from: 0, to: 7 * 60 + 15 });
  });

  it('needs a week of nights', () => {
    expect(hours(times(6, [23, 8]))).toBeNull();
  });

  it('works for bedtimes either side of noon', () => {
    const list = [...times(7, [11.5, 8]), ...times(7, [12.5, 8])];
    const found = hours(list);
    expect(found?.from).toBeGreaterThanOrEqual(11.5 * 60);
    expect(found?.from).toBeLessThanOrEqual(12.5 * 60);
    expect(found?.to).toBeGreaterThanOrEqual(19.5 * 60);
  });

  it('gives none for shifts that swap, but allows late weekends', () => {
    expect(hours([...times(7, [23, 8]), ...times(7, [9, 8])])).toBeNull();
    expect(hours([...times(2, [26, 8]), ...times(5, [23, 8])])).toEqual({
      from: 23 * 60,
      to: 7 * 60,
    });
  });

  it('leaves out nights from more than three weeks ago', () => {
    expect(hours(times(14, [9, 8]), { last: addDays(TODAY, -21) })).toBeNull();
  });

  it('leaves out naps, however regular', () => {
    expect(hours(times(10, [14, 0.7]))).toBeNull();
  });

  it('starts again after a move to another time zone', () => {
    const nights = times(14, [23, 8]);
    expect(hours(nights, { movedOn: addDays(TODAY, -6) })).toBeNull();
    expect(hours(nights, { movedOn: addDays(TODAY, -7) })).not.toBeNull();
  });
});
