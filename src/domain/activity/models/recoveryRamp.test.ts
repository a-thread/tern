import { addDays } from '@shared/utils/date';
import {
  easedGoal,
  fullGoalDay,
  rampShares,
  RecoveryRamp,
} from './recoveryRamp';

const FROM = '2026-10-01';
const day = (n: number) => addDays(FROM, n);
const unwell = (...n: number[]) => new Set(n.map(day));
const shares = (u: Set<string>, changed: string[] = [], to = 25) =>
  rampShares(u, changed, FROM, day(to));
const at = (m: Map<string, number>, n: number) => m.get(day(n)) ?? 1;

describe('rampShares', () => {
  it('eases nothing with no unwell days', () => {
    expect(shares(unwell()).size).toBe(0);
  });

  it('starts at half after one unwell day and is full on the third day', () => {
    const m = shares(unwell(5));
    expect(at(m, 5)).toBe(1); // the unwell day itself isn't eased
    expect(at(m, 6)).toBe(RecoveryRamp.START_SHARE);
    expect(at(m, 7)).toBeCloseTo(0.75);
    expect(at(m, 8)).toBe(1);
  });

  it('takes longer after more unwell days in a row, up to a week', () => {
    const three = shares(unwell(5, 6, 7));
    expect(at(three, 8)).toBe(0.5);
    expect(at(three, 11)).toBeLessThan(1);
    expect(at(three, 12)).toBe(1);
    const many = shares(unwell(2, 3, 4, 5, 6, 7, 8, 9, 10));
    expect(at(many, 11)).toBe(0.5);
    expect(at(many, 16)).toBeLessThan(1);
    expect(at(many, 17)).toBe(1); // 7 days, however long the run
  });

  it('never goes above the goal', () => {
    for (const s of shares(unwell(5, 6)).values()) expect(s).toBeLessThan(1);
  });

  it('a run mid-climb restarts no lower than where it was', () => {
    const m = shares(unwell(5, 8));
    // Day 6 is 0.5 and day 7 is 0.75; unwell on day 8; the new climb starts at 0.75.
    expect(at(m, 9)).toBeCloseTo(0.75);
    expect(at(m, 10)).toBeGreaterThan(0.75);
    expect(at(m, 11)).toBe(1);
  });

  it('is cancelled by a goal change since the run began', () => {
    const during = shares(unwell(5), [day(5)]);
    expect(at(during, 6)).toBe(1);
    const mid = shares(unwell(5), [day(7)]);
    expect(at(mid, 6)).toBe(0.5);
    expect(at(mid, 7)).toBe(1);
    const before = shares(unwell(5), [day(3)]);
    expect(at(before, 6)).toBe(0.5);
  });

  it('is derived: marking a day unwell later changes the ramp, with nothing stored', () => {
    expect(at(shares(unwell(5)), 6)).toBe(0.5);
    expect(at(shares(unwell()), 6)).toBe(1);
  });
});

describe('easedGoal', () => {
  it('rounds to 100 and never exceeds the goal', () => {
    expect(easedGoal(8000, 0.5)).toBe(4000);
    expect(easedGoal(4800, 0.75)).toBe(3600);
    expect(easedGoal(8000, 1)).toBe(8000);
  });

  it('never goes below the lowest goal allowed, or above a small one', () => {
    expect(easedGoal(500, 0.5)).toBe(400);
    expect(easedGoal(400, 0.5)).toBe(400);
  });
});

describe('fullGoalDay', () => {
  it('is the first day back at the full goal', () => {
    expect(fullGoalDay(unwell(4), [], FROM, day(5))).toBe(day(7));
    expect(fullGoalDay(unwell(3, 4), [], FROM, day(5))).toBe(day(8));
  });

  it('skips unwell days marked ahead', () => {
    expect(fullGoalDay(unwell(4, 6), [], FROM, day(5))).toBe(day(9));
  });
});
