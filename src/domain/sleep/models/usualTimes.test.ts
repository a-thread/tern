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

  it('works for bedtimes either side of noon', () => {
    const dayNight = (day: number, bed: number) => {
      const night = timed(day, [bed, 0], [bed + 8, 0]);
      return { ...night, times: { ...night.times, bedAt: at(day, bed) } };
    };
    expect(
      usualTimes([dayNight(5, 11), dayNight(6, 13), dayNight(7, 12)]),
    ).toEqual({ bedMinutes: 12 * 60, wakeMinutes: 20 * 60, nights: 3 });
  });

  it('keeps a bedtime with its own wake time on a mixed schedule', () => {
    const usual = usualTimes([
      timed(5, [22, 0], [6, 0]),
      timed(6, [14, 0], [22, 0]),
      timed(7, [23, 0], [13, 0]),
      timed(8, [15, 0], [7, 0]),
    ]);
    expect([
      [22, 6],
      [14, 22],
      [23, 13],
      [15, 7],
    ]).toContainEqual([usual!.bedMinutes / 60, usual!.wakeMinutes / 60]);
  });

  it('needs at least three nights', () => {
    expect(usualTimes([timed(5, [23, 0], [7, 0])])).toBeNull();
  });
});
