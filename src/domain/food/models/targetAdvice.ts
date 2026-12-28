import type { Aim } from '../../settings/models/aim';
import {
  EnergyStatus,
  AdaptiveTarget,
  cutHeldBack,
  holdsCuts,
  suggestTarget,
  type BurnEstimate,
} from './energyBalance';

export enum PaceTrend {
  Losing = 'losing',
  Steady = 'steady',
  Gaining = 'gaining',
}

/** Weekly weight change in pounds, negative for a loss: as it is, and as the aim asks. */
export type PaceGap = {
  actualLb: number;
  aimLb: number;
  trend: PaceTrend;
  aimTrend: PaceTrend;
};

export class Pace {
  /** Closer than this a week counts as the same pace, or as holding steady. */
  static readonly SAME_LB = 0.2;
}

export type TargetAdvice = {
  /** The target the estimate and aim point to. */
  suggestion: number;
  /** The aim asked for a cut and the limits held it back. */
  heldBack: boolean;
  /** Already eating little or losing fast, so no diet feature is put in front of them. */
  cutsHeld: boolean;
  /** Set only when the pace of weight change is why the target would move. */
  paceGap: PaceGap | null;
};

/** Null until there is enough logged to estimate from. */
export function adviseTarget(
  estimate: BurnEstimate | null,
  aim: Aim,
  currentTarget: number,
): TargetAdvice | null {
  if (estimate?.status !== EnergyStatus.Ready) return null;
  const { kcal, weightLb } = estimate;
  const suggestion = suggestTarget(
    kcal,
    aim,
    currentTarget,
    weightLb,
    estimate,
  );
  return {
    suggestion,
    heldBack: cutHeldBack(kcal, aim, currentTarget, weightLb, estimate),
    cutsHeld: holdsCuts(estimate, weightLb),
    paceGap: paceGap(estimate.weeklyChangeLb, aim, suggestion - currentTarget),
  };
}

/** A raise is explained by being under the aim's pace, a cut by being over it. */
function paceGap(actualLb: number, aim: Aim, move: number): PaceGap | null {
  const aimLb =
    (AdaptiveTarget.AIM_OFFSET[aim] * 7) / AdaptiveTarget.KCAL_PER_LB;
  const under = actualLb <= aimLb - Pace.SAME_LB;
  const over = actualLb >= aimLb + Pace.SAME_LB;
  if (!(move > 0 && under) && !(move < 0 && over)) return null;
  return {
    actualLb,
    aimLb,
    trend: trendOf(actualLb, Pace.SAME_LB),
    // An aim to hold is exactly zero, so any other aim has a direction.
    aimTrend: trendOf(aimLb, Number.MIN_VALUE),
  };
}

function trendOf(weeklyLb: number, atLeast: number): PaceTrend {
  if (weeklyLb <= -atLeast) return PaceTrend.Losing;
  if (weeklyLb >= atLeast) return PaceTrend.Gaining;
  return PaceTrend.Steady;
}
