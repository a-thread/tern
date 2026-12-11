import { SleepStage, type SleepSample } from './sleepSample';
import { inWindows, sampleDay } from './sleepWindow';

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

describe('inWindows', () => {
  it('cuts a range into consecutive windows, the last one shorter', () => {
    const w = inWindows(new Date(2026, 0, 1), new Date(2026, 2, 15), 30);
    expect(w).toHaveLength(3);
    expect(w[0][0]).toEqual(new Date(2026, 0, 1));
    expect(w[0][1]).toEqual(w[1][0]);
    expect(w[1][1]).toEqual(w[2][0]);
    expect(w[2][1]).toEqual(new Date(2026, 2, 15));
  });

  it('is one window when the range is short, and none when empty', () => {
    expect(
      inWindows(new Date(2026, 0, 1), new Date(2026, 0, 5), 30),
    ).toHaveLength(1);
    expect(
      inWindows(new Date(2026, 0, 5), new Date(2026, 0, 5), 30),
    ).toHaveLength(0);
  });
});
