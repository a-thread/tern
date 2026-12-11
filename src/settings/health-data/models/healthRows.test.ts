import { HealthAccess } from '@/domain/health/models/healthAccess';
import { HealthAppState } from '@/domain/health/models/healthAppState';
import {
  healthRowState,
  healthSummaryAction,
  HealthRowState,
  HealthSummaryAction,
  weekStepsAverage,
  weekWorkoutCount,
} from './healthRows';

describe('healthRowState', () => {
  it('is off whenever the switch is off, whatever access says', () => {
    expect(healthRowState(false, HealthAccess.Connected)).toBe(
      HealthRowState.Off,
    );
  });

  it('reads once allowed, and otherwise waits for permission', () => {
    expect(healthRowState(true, HealthAccess.Connected)).toBe(
      HealthRowState.Reading,
    );
    expect(healthRowState(true, HealthAccess.NeedsPermission)).toBe(
      HealthRowState.NeedsPermission,
    );
  });
});

describe('healthSummaryAction', () => {
  const waiting = [HealthRowState.Reading, HealthRowState.NeedsPermission];

  it('offers to install or update Health Connect before anything else', () => {
    expect(healthSummaryAction(HealthAppState.NotInstalled, waiting)).toBe(
      HealthSummaryAction.Install,
    );
    expect(healthSummaryAction(HealthAppState.NeedsUpdate, waiting)).toBe(
      HealthSummaryAction.Update,
    );
  });

  it('offers Connect only while nothing is read and a switched-on type waits', () => {
    expect(
      healthSummaryAction(HealthAppState.Ready, [
        HealthRowState.NeedsPermission,
        HealthRowState.Off,
      ]),
    ).toBe(HealthSummaryAction.Connect);
    // Steps already read: workouts are asked for from their own row instead.
    expect(healthSummaryAction(HealthAppState.Ready, waiting)).toBe(
      HealthSummaryAction.None,
    );
    expect(
      healthSummaryAction(HealthAppState.Ready, [
        HealthRowState.Reading,
        HealthRowState.Off,
      ]),
    ).toBe(HealthSummaryAction.None);
  });

  it('offers nothing where there is no health app', () => {
    expect(healthSummaryAction(HealthAppState.Unavailable, waiting)).toBe(
      HealthSummaryAction.None,
    );
  });
});

describe('weekStepsAverage', () => {
  it('averages the 7 days before today, leaving today out', () => {
    const steps = {
      '2026-12-10': 50_000,
      '2026-12-09': 7000,
      '2026-12-03': 7000,
      '2026-12-02': 99_000,
    };
    expect(weekStepsAverage(steps, '2026-12-10')).toBe(2000);
  });

  it('is null when nothing was read, so a refused permission shows up at once', () => {
    expect(weekStepsAverage({ '2026-12-10': 3000 }, '2026-12-10')).toBeNull();
  });
});

describe('weekWorkoutCount', () => {
  it('counts workouts from the 7 days before today', () => {
    expect(
      weekWorkoutCount(
        ['2026-12-10', '2026-12-09', '2026-12-09', '2026-12-01'],
        '2026-12-10',
      ),
    ).toBe(2);
  });
});
