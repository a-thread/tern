import { addDays } from '@shared/utils/date';
import { DayState } from '@shared/models/dayState';
import {
  buildDays,
  computeStreak,
  restDaysLeft,
  withFreezes,
  type DayRecord,
} from './dayRecord';

const TODAY = '2026-10-08'; // a Thursday
const on = (offset: number) => addDays(TODAY, offset);

const build = (opts: {
  steps?: Record<string, number>;
  rest?: string[];
  sick?: string[];
  autoDetect?: boolean;
  restPerWeek?: number;
  count?: number;
}) =>
  buildDays({
    stepsByDay: opts.steps ?? {},
    restDays: new Set(opts.rest ?? []),
    sickDays: new Set(opts.sick ?? []),
    goalFor: () => 8000,
    restPerWeek: opts.restPerWeek ?? 2,
    autoDetect: opts.autoDetect ?? false,
    today: TODAY,
    count: opts.count ?? 7,
  });

const states = (days: DayRecord[]) => days.map((d) => d.state);

describe('buildDays with sick days', () => {
  it('marks a chosen sick day Sick, however few steps there are', () => {
    const d = build({ sick: [on(-1)], steps: { [on(-1)]: 300 } }).at(-2)!;
    expect(d.state).toBe(DayState.Sick);
    expect(d.chosenSick).toBe(true);
  });

  it('keeps a sick day sick when the goal was reached, and still records that it was', () => {
    const d = build({ sick: [on(-1)], steps: { [on(-1)]: 9000 } }).at(-2)!;
    expect(d.state).toBe(DayState.Sick);
    expect(d.reachedGoal).toBe(true);
  });

  it('lets sick replace a rest day chosen for the same date', () => {
    const d = build({ sick: [on(-1)], rest: [on(-1)] }).at(-2)!;
    expect(d.state).toBe(DayState.Sick);
    expect(d.chosenRest).toBe(false);
  });

  it('does not use the weekly rest allowance, so detection still has it', () => {
    // Monday to Wednesday; a sick Monday must not crowd out detected rest.
    const days = build({
      sick: [on(-3)],
      rest: [on(-3)],
      steps: { [on(-2)]: 100, [on(-1)]: 100 },
      autoDetect: true,
      restPerWeek: 1,
      count: 5,
    });
    expect(days.find((d) => d.day === on(-2))?.state).toBe(DayState.Rest);
  });

  it('is not auto-detected: only a chosen day is sick', () => {
    const days = build({ autoDetect: true, steps: { [on(-3)]: 100 } });
    expect(days.some((d) => d.state === DayState.Sick)).toBe(false);
  });
});

describe('streaks through sick days', () => {
  it('holds the streak without adding to it, even when the goal was reached', () => {
    const days = build({
      steps: { [on(-3)]: 9000, [on(-2)]: 9000, [on(-1)]: 9000 },
      sick: [on(-2)],
      count: 4,
    });
    expect(computeStreak(days)).toBe(2);
    expect(withFreezes(days).streak).toBe(2);
  });

  it('holds across a run of sick days with no limit', () => {
    const days = build({
      steps: { [on(-6)]: 9000 },
      sick: [on(-5), on(-4), on(-3), on(-2), on(-1)],
    });
    const { streak, freezes } = withFreezes(days);
    expect(streak).toBe(1);
    expect(freezes).toBe(0);
    expect(computeStreak(days)).toBe(1);
  });

  it('spends no freeze and earns none', () => {
    const steps: Record<string, number> = {};
    for (let i = -6; i <= -1; i++) steps[on(i)] = 9000;
    // A week of goals earns one freeze; a sick day then neither spends nor earns.
    const goal = build({ steps: { ...steps, [on(0)]: 9000 } });
    expect(withFreezes(goal).freezes).toBe(1);
    const sick = build({ steps, sick: [on(-1)] });
    const out = withFreezes(sick);
    expect(out.days.some((d) => d.state === DayState.Frozen)).toBe(false);
    expect(out.freezes).toBe(0);
  });

  it('keeps a freeze already earned', () => {
    const steps: Record<string, number> = {};
    for (let i = -8; i <= -2; i++) steps[on(i)] = 9000;
    const days = build({ steps, sick: [on(-1)], count: 9 });
    expect(withFreezes(days).freezes).toBe(1);
  });

  it('does not end the streak the way a missed day does', () => {
    const missed = build({ steps: { [on(-3)]: 9000 }, count: 3 });
    expect(computeStreak(missed)).toBe(0);
    const sick = build({
      steps: { [on(-3)]: 9000 },
      sick: [on(-2), on(-1)],
      count: 4,
    });
    expect(states(sick)).toEqual([
      DayState.Goal,
      DayState.Sick,
      DayState.Sick,
      DayState.None,
    ]);
    expect(computeStreak(sick)).toBe(1);
  });
});

describe('restDaysLeft with sick days', () => {
  it('returns the allowance when a rest day becomes a sick day', () => {
    const rest = build({ rest: [on(-1)] });
    expect(restDaysLeft(rest, TODAY, 2)).toBe(1);
    const sick = build({ rest: [on(-1)], sick: [on(-1)] });
    expect(restDaysLeft(sick, TODAY, 2)).toBe(2);
  });

  it('is not used up by sick days alone', () => {
    const days = build({ sick: [on(-2), on(-1), on(0)] });
    expect(restDaysLeft(days, TODAY, 2)).toBe(2);
  });
});
