import { SleepSource } from './sleepNight';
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
