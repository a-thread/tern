import { SleepStage, type SleepSample } from './sleepSample';
import { sampleDay } from './sleepWindow';

const sample = (end: Date): SleepSample => ({
  start: new Date(end.getTime() - 3_600_000).toISOString(),
  end: end.toISOString(),
  stage: SleepStage.Asleep,
  source: 'test',
});

describe('sampleDay', () => {
  it('files a stretch that ends before midnight under the next morning', () => {
    expect(sampleDay(sample(new Date(2026, 11, 9, 23, 59)))).toBe('2026-12-10');
  });

  it('files a stretch that ends in the morning under that day', () => {
    expect(sampleDay(sample(new Date(2026, 11, 10, 7, 0)))).toBe('2026-12-10');
  });
});
