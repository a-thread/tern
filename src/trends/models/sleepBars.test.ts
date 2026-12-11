import { SleepSource, type SleepNight } from '@/domain/sleep/models/sleepNight';
import { TrendRange } from './trendRange';
import { fromNoon, sleepBars } from './sleepBars';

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
    expect(fromNoon('2026-12-10', at(9, 23))).toBe(11 * 60);
    expect(fromNoon('2026-12-10', at(10, 7))).toBe(19 * 60);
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
      { key: '2026-12-09', bed: 660, wake: 1140, rating: 4 },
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
    expect(out.usualBed).toBe(690); // halfway between 11 pm and midnight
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

  it('shows 6 pm to noon, widened to fit the nights in range', () => {
    const usual = night(9, [23, 0], [7, 0]);
    const usualChart = sleepBars(
      { [usual.day]: usual },
      TrendRange.Week,
      '2026-12-10',
    );
    expect([usualChart.top, usualChart.bottom]).toEqual([6 * 60, 24 * 60]);
    const daySleeper = night(10, [13, 0], [21, 0]);
    daySleeper.times!.bedAt = at(10, 13);
    const early = night(8, [17, 0], [1, 0]);
    const chart = sleepBars(
      { [daySleeper.day]: daySleeper, [early.day]: early },
      TrendRange.Week,
      '2026-12-10',
    );
    expect([chart.top, chart.bottom]).toEqual([5 * 60, 33 * 60]);
  });

  it('averages the ratings given, and leaves it out when none were', () => {
    const a = night(8, [23, 0], [7, 0], 480, 2);
    const b = night(9, [23, 0], [7, 0], 480, 5);
    const c = night(10, [23, 0], [7, 0], 480);
    const rated = sleepBars(
      { [a.day]: a, [b.day]: b, [c.day]: c },
      TrendRange.Week,
      '2026-12-10',
    );
    expect(rated.averageRating).toBe(3.5);
    expect(
      sleepBars({ [c.day]: c }, TrendRange.Week, '2026-12-10').averageRating,
    ).toBeNull();
  });

  it('shades a week by its middle rating', () => {
    const nights = Object.fromEntries(
      [
        [7, 2],
        [8, 4],
        [9, 5],
        [10, null],
      ].map(([d, r]) => {
        const n = night(d as number, [23, 0], [7, 0], 480, r as number | null);
        return [n.day, n];
      }),
    );
    expect(
      sleepBars(nights, TrendRange.SixMonths, '2026-12-10').bars[0].rating,
    ).toBe(4);
  });

  it('gives every day of the range a place, so one night is one thin bar', () => {
    const one = night(9, [23, 0], [7, 0], 480);
    const month = sleepBars({ [one.day]: one }, TrendRange.Month, '2026-12-10');
    expect(month.slots).toHaveLength(30);
    expect(month.slots.filter((s) => s.bar)).toHaveLength(1);
    expect(month.slots[28]).toMatchObject({ key: '2026-12-09' });
    expect(
      sleepBars({ [one.day]: one }, TrendRange.SixMonths, '2026-12-10').slots,
    ).toHaveLength(25);
  });
});
