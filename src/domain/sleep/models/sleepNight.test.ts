import { isValidNight, mergeNights, SleepSource } from './sleepNight';
import { nightsFromSamples } from './nightsFromSamples';
import { SleepStage, type SleepSample } from './sleepSample';

const at = (day: number, h: number, m = 0) =>
  new Date(2026, 11, day, h, m).toISOString();

const sample = (
  start: string,
  end: string,
  stage = SleepStage.Asleep,
  source = 'ring',
): SleepSample => ({ start, end, stage, source });

const night = (samples: SleepSample[], source = SleepSource.HealthConnect) =>
  nightsFromSamples(samples, source);

describe('mergeNights', () => {
  const health = night([sample(at(9, 23), at(10, 7))]);
  const entry = (over: object) => ({
    day: '2026-12-10',
    bedAt: null,
    wakeAt: null,
    rating: null,
    updatedAt: at(10, 8),
    ...over,
  });

  it('lets a rating alone rate the health app’s night', () => {
    const merged = mergeNights(health, [entry({ rating: 4 })]);
    expect(merged['2026-12-10']).toMatchObject({
      rating: 4,
      source: SleepSource.HealthConnect,
      times: health['2026-12-10'].times,
    });
  });

  it('lets times logged by hand win over the health app', () => {
    const merged = mergeNights(health, [
      entry({ bedAt: at(10, 0, 30), wakeAt: at(10, 6, 30) }),
    ]);
    expect(merged['2026-12-10']).toMatchObject({
      source: SleepSource.Manual,
      times: { asleepMinutes: 6 * 60 },
    });
  });

  it('keeps a rating with no night to rate, without times', () => {
    const merged = mergeNights({}, [entry({ rating: 2 })]);
    expect(merged['2026-12-10']).toMatchObject({ times: null, rating: 2 });
  });
});

describe('isValidNight', () => {
  it('rejects a night that ends before it starts, or lasts over 16 hours', () => {
    expect(isValidNight(at(10, 7), at(9, 23))).toBe(false);
    expect(isValidNight(at(9, 6), at(10, 7))).toBe(false);
    expect(isValidNight(at(9, 23), at(10, 7))).toBe(true);
  });
});
