import type { Aim } from '../../settings/models/aim';
import {
  cutHeldBack,
  holdsCuts,
  suggestTarget,
  type BurnEstimate,
} from './energyBalance';

export type TargetAdvice = {
  /** The target the estimate and aim point to. */
  suggestion: number;
  /** The aim asked for a cut and the limits held it back. */
  heldBack: boolean;
  /** Already eating little or losing fast, so no diet feature is put in front of them. */
  cutsHeld: boolean;
};

/** Null until there is enough logged to estimate from. */
export function adviseTarget(
  estimate: BurnEstimate | null,
  aim: Aim,
  currentTarget: number,
): TargetAdvice | null {
  if (estimate?.status !== 'ready') return null;
  const { kcal, weightLb } = estimate;
  return {
    suggestion: suggestTarget(kcal, aim, currentTarget, weightLb, estimate),
    heldBack: cutHeldBack(kcal, aim, currentTarget, weightLb, estimate),
    cutsHeld: holdsCuts(estimate, weightLb),
  };
}
