import { Aim } from '../../settings/models/aim';
import type { BurnEstimate } from './energyBalance';
import { adviseTarget, PaceTrend } from './targetAdvice';
import { EnergyStatus } from './energyBalance';

const ready = {
  status: EnergyStatus.Ready,
  kcal: 2200,
  weightLb: 180,
  meanIntake: 2200,
  weeklyChangeLb: 0,
} as BurnEstimate;

describe('adviseTarget', () => {
  it('says nothing before there is an estimate', () => {
    expect(adviseTarget(null, Aim.Maintain, 2000)).toBeNull();
  });

  it('suggests a step towards what the estimate points to', () => {
    expect(adviseTarget(ready, Aim.Maintain, 2000)).toEqual({
      suggestion: 2100,
      heldBack: false,
      cutsHeld: false,
      paceGap: null,
    });
  });

  it('holds back a cut for someone already eating little', () => {
    const little = { ...ready, meanIntake: 1300 } as BurnEstimate;
    expect(adviseTarget(little, Aim.Lose, 2000)).toEqual({
      suggestion: 2000,
      heldBack: true,
      cutsHeld: true,
      paceGap: null,
    });
  });

  it('gives the pace as the reason for a raise when losing too fast', () => {
    const fast = { ...ready, weeklyChangeLb: -1.4 } as BurnEstimate;
    expect(adviseTarget(fast, Aim.Lose, 1600)?.paceGap).toEqual({
      actualLb: -1.4,
      aimLb: -1,
      trend: PaceTrend.Losing,
      aimTrend: PaceTrend.Losing,
    });
  });

  it('calls a small change steady, under a gaining aim', () => {
    const flat = { ...ready, weeklyChangeLb: -0.1 } as BurnEstimate;
    expect(adviseTarget(flat, Aim.Gain, 2000)?.paceGap).toMatchObject({
      trend: PaceTrend.Steady,
      aimTrend: PaceTrend.Gaining,
    });
  });

  it('gives no pace reason where the pace points the other way', () => {
    const slow = { ...ready, weeklyChangeLb: -0.5 } as BurnEstimate;
    expect(adviseTarget(slow, Aim.Lose, 1600)?.paceGap).toBeNull();
  });
});
