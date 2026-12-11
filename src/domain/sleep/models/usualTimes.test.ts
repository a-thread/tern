import { SleepSource, type SleepNight } from './sleepNight';
import { usualTimes } from './usualTimes';

const at = (day: number, h: number, m = 0) =>
  new Date(2026, 11, day, h, m).toISOString();

describe('usualTimes', () => {
  const timed = (day: number, bed: [number, number], wake: [number, number]) =>
    ({
      day: `2026-12-${String(day).padStart(2, '0')}`,
      times: {
        bedAt: at(day - 1, ...bed),
        wakeAt: at(day, ...wake),
        asleepMinutes: 0,
      },
      rating: null,
      source: SleepSource.Manual,
    }) satisfies SleepNight;

  it('takes the median, with bedtimes either side of midnight counted together', () => {
    const usual = usualTimes([
      timed(5, [23, 30], [7, 0]),
      timed(6, [0, 30], [7, 30]),
      timed(7, [23, 0], [6, 30]),
    ]);
    expect(usual).toEqual({
      bedMinutes: 23 * 60 + 30,
      wakeMinutes: 7 * 60,
      nights: 3,
    });
  });

  it('needs at least three nights', () => {
    expect(usualTimes([timed(5, [23, 0], [7, 0])])).toBeNull();
  });
});
