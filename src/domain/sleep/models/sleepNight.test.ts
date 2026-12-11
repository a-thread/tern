import {
  isValidNight,
  mergeNights,
  nightsFromSamples,
  SleepSource,
  SleepStage,
  sleepRatingWord,
  timeAround,
  usualTimes,
  type SleepNight,
  type SleepSample,
} from './sleepNight';

/** A local time, as ISO: `at(10, 23, 30)` is Dec 10, 23:30 on the phone's clock. */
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

describe('nightsFromSamples', () => {
  it('files a night under the day it ended, from first sleep to waking', () => {
    const nights = night([
      sample(at(9, 23), at(10, 3)),
      sample(at(10, 3), at(10, 3, 20), SleepStage.Awake),
      sample(at(10, 3, 20), at(10, 6, 40)),
    ]);
    expect(Object.keys(nights)).toEqual(['2026-12-10']);
    expect(nights['2026-12-10'].times).toEqual({
      bedAt: at(9, 23),
      wakeAt: at(10, 6, 40),
      asleepMinutes: 7 * 60 + 20, // awake time left out
    });
  });

  it('keeps the longest sleep that day, so a nap doesn’t replace the night', () => {
    const nights = night([
      sample(at(9, 23), at(10, 7)),
      sample(at(10, 14), at(10, 14, 40)),
    ]);
    expect(nights['2026-12-10'].times?.asleepMinutes).toBe(8 * 60);
  });

  it('works for a night shift that sleeps through the day', () => {
    const nights = night([sample(at(10, 8), at(10, 15, 30))]);
    expect(nights['2026-12-10'].times?.asleepMinutes).toBe(7 * 60 + 30);
  });

  it('uses one source when a ring and a watch both record it, never both', () => {
    const nights = night([
      sample(at(9, 23), at(10, 7), SleepStage.Asleep, 'watch'),
      sample(at(9, 23, 10), at(10, 3), SleepStage.Light, 'ring'),
      sample(at(10, 3), at(10, 6, 30), SleepStage.Deep, 'ring'),
    ]);
    // The ring has stages, so it wins even with less sleep than the watch.
    expect(nights['2026-12-10'].times?.asleepMinutes).toBe(7 * 60 + 20);
  });

  it('prefers a source that recorded sleep over one that only recorded time in bed', () => {
    const nights = night([
      sample(at(9, 22, 30), at(10, 7), SleepStage.InBed, 'phone'),
      sample(at(9, 23, 10), at(10, 6, 40), SleepStage.Asleep, 'watch'),
    ]);
    expect(nights['2026-12-10'].times?.asleepMinutes).toBe(7 * 60 + 30);
  });

  it('counts time in bed when a tracker records nothing else', () => {
    const nights = night([sample(at(9, 22, 30), at(10, 6), SleepStage.InBed)]);
    expect(nights['2026-12-10'].times?.asleepMinutes).toBe(7 * 60 + 30);
  });

  it('counts overlapping samples once', () => {
    const nights = night([
      sample(at(9, 23), at(10, 5)),
      sample(at(10, 4), at(10, 7)),
    ]);
    expect(nights['2026-12-10'].times?.asleepMinutes).toBe(8 * 60);
  });
});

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

describe('small helpers', () => {
  it('puts an evening time on the day before, and a morning time on the day', () => {
    expect(timeAround('2026-12-10', 23 * 60)).toBe(at(9, 23));
    expect(timeAround('2026-12-10', 7 * 60)).toBe(at(10, 7));
  });

  it('rejects a night that ends before it starts, or lasts over 16 hours', () => {
    expect(isValidNight(at(10, 7), at(9, 23))).toBe(false);
    expect(isValidNight(at(9, 6), at(10, 7))).toBe(false);
    expect(isValidNight(at(9, 23), at(10, 7))).toBe(true);
  });

  it('names a rating', () => {
    expect(sleepRatingWord(4)).toBe('Rested');
  });
});
