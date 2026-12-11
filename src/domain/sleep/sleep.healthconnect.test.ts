import { SleepStage } from './models/sleepSample';
import { sessionToSamples } from './sleep.healthconnect';

describe('sessionToSamples', () => {
  it('turns each stage into a sample from the app that wrote it', () => {
    expect(
      sessionToSamples({
        startTime: '2026-12-09T23:00:00Z',
        endTime: '2026-12-10T07:00:00Z',
        metadata: { dataOrigin: 'com.ouraring.oura' },
        stages: [
          {
            startTime: '2026-12-09T23:00:00Z',
            endTime: '2026-12-10T01:00:00Z',
            stage: 5,
          },
          {
            startTime: '2026-12-10T01:00:00Z',
            endTime: '2026-12-10T01:10:00Z',
            stage: 7,
          },
        ],
      }).map((s) => [s.stage, s.source]),
    ).toEqual([
      [SleepStage.Deep, 'com.ouraring.oura'],
      [SleepStage.Awake, 'com.ouraring.oura'],
    ]);
  });

  it('counts a session with no stages as asleep throughout', () => {
    const [only] = sessionToSamples({
      startTime: '2026-12-09T23:00:00Z',
      endTime: '2026-12-10T07:00:00Z',
    });
    expect(only).toMatchObject({
      stage: SleepStage.Asleep,
      start: '2026-12-09T23:00:00.000Z',
      end: '2026-12-10T07:00:00.000Z',
    });
  });
});
