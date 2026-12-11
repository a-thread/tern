import { SleepSource, type SleepNight } from './sleepNight';
import { waitingForHealth } from './waitingForHealth';

const read = (...days: string[]): Record<string, SleepNight> =>
  Object.fromEntries(
    days.map((day) => [
      day,
      { day, times: null, rating: null, source: SleepSource.HealthConnect },
    ]),
  );

describe('waitingForHealth', () => {
  it('waits while a night came in any of the last three mornings', () => {
    expect(waitingForHealth(read('2026-12-09'), '2026-12-10')).toBe(true);
    expect(waitingForHealth(read('2026-12-07'), '2026-12-10')).toBe(true);
  });

  it('stops waiting after three mornings without one', () => {
    expect(waitingForHealth(read('2026-12-06'), '2026-12-10')).toBe(false);
    expect(waitingForHealth({}, '2026-12-10')).toBe(false);
  });
});
