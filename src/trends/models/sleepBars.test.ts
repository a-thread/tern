import { SleepSource, type SleepNight } from '@/domain/sleep/models/sleepNight';
import { TrendRange } from './trendRange';
import { afterSixPm, sleepBars } from './sleepBars';

const at = (day: number, h: number, m = 0) =>
  new Date(2026, 11, day, h, m).toISOString();
const night = (
  day: number,
  bed: [number, number],
  wake: [number, number],
  asleepMinutes = 0,
  rating: number | null = null,
): SleepNight => ({
  day: `2026-12-${String(day).padStart(2, '0')}`,
  times: {
    bedAt: at(day - 1, ...bed),
    wakeAt: at(day, ...wake),
    asleepMinutes,
  },
  rating,
  source: SleepSource.Manual,
});

describe('sleepBars', () => {
  it('draws each night from bedtime to waking, in minutes after 6 pm', () => {
    expect(afterSixPm('2026-12-10', at(9, 23))).toBe(5 * 60);
    expect(afterSixPm('2026-12-10', at(10, 7))).toBe(13 * 60);
    const { bars, count } = sleepBars(
      {
        '2026-12-09': night(9, [23, 0], [7, 0], 480, 4),
        '2026-12-10': { ...night(10, [22, 0], [6, 0]), times: null },
      },
      TrendRange.Week,
      '2026-12-10',
    );
    expect(count).toBe(1);
    expect(bars).toEqual([
      { key: '2026-12-09', bed: 300, wake: 780, rated: true },
    ]);
  });

  it('averages the length and finds the usual bedtime', () => {
    const a = night(8, [23, 0], [7, 0], 480);
    const b = night(9, [0, 0], [7, 0], 420);
    b.times!.bedAt = at(9, 0); // midnight, on the day itself
    const out = sleepBars(
      { [a.day]: a, [b.day]: b },
      TrendRange.Week,
      '2026-12-10',
    );
    expect(out.averageMinutes).toBe(450);
    expect(out.usualBed).toBe(330); // halfway between 11 pm and midnight
  });

  it('draws half a year as one bar a week', () => {
    const nights = Object.fromEntries(
      [7, 8, 9, 10].map((d) => {
        const n = night(d, [23, 0], [7, 0]);
        return [n.day, n];
      }),
    );
    // Dec 7 is a Monday, so the four nights make one week.
    expect(
      sleepBars(nights, TrendRange.SixMonths, '2026-12-10').bars,
    ).toHaveLength(1);
  });

  it('runs past noon only when a night does, to the hour after the latest wake', () => {
    const usual = night(9, [23, 0], [7, 0]);
    expect(
      sleepBars({ [usual.day]: usual }, TrendRange.Week, '2026-12-10').length,
    ).toBe(18 * 60);
    const shift = night(10, [8, 0], [15, 30]);
    shift.times!.bedAt = at(10, 8);
    expect(
      sleepBars({ [shift.day]: shift }, TrendRange.Week, '2026-12-10').length,
    ).toBe(22 * 60);
  });
});
