import { manualTimes, SleepSource } from './sleepNight';
import { isNap } from './isNap';

const sleep = (bed: number, hours: number, source = SleepSource.HealthKit) => {
  const start = new Date(2026, 10, 10, 0, bed * 60);
  const end = new Date(start.getTime() + hours * 3_600_000);
  return {
    day: '2026-11-10',
    times: manualTimes(start.toISOString(), end.toISOString()),
    rating: null,
    source,
  };
};

describe('isNap', () => {
  it('is a short sleep in the daytime or evening', () => {
    expect(isNap(sleep(14, 0.7))).toBe(true);
  });

  it('is never a short night, however late', () => {
    expect(isNap(sleep(3, 2))).toBe(false);
    expect(isNap(sleep(22.5, 2))).toBe(false);
    // Asleep at last after being up all night.
    expect(isNap(sleep(7.25, 2.5))).toBe(false);
  });

  it('leaves out longer day sleeps and anything logged by hand', () => {
    expect(isNap(sleep(9, 4))).toBe(false);
    expect(isNap(sleep(14, 1, SleepSource.Manual))).toBe(false);
  });
});
