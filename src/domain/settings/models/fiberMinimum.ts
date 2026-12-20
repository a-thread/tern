/** The daily fiber floor in grams: how it follows the calorie target and the range it can take. */
export class FiberMinimum {
  /** The usual guideline: 14 g of fiber for every 1,000 calories. */
  static readonly G_PER_1000_KCAL = 14;

  static readonly MIN_G = 5;

  static readonly MAX_G = 70;
}

/** Keeps a minimum whole and within range. */
export const clampFiberMinimum = (g: number) =>
  Math.min(Math.max(Math.round(g), FiberMinimum.MIN_G), FiberMinimum.MAX_G);

/** Where the minimum in use comes from, for the words that explain it. */
export enum FiberMinimumSource {
  /** Follows the calorie target the person tracks. */
  CalorieTarget = 'calorieTarget',
  /** Follows the guideline on a calorie target that isn't tracked, so isn't on screen. */
  Guideline = 'guideline',
  ByHand = 'byHand',
}

export function fiberMinimumSource(s: {
  fiberMinimum: number | null;
  trackCalories: boolean;
}) {
  if (s.fiberMinimum !== null) return FiberMinimumSource.ByHand;
  return s.trackCalories
    ? FiberMinimumSource.CalorieTarget
    : FiberMinimumSource.Guideline;
}

/** The minimum in use: one set by hand, or else one from the calorie target. */
export const fiberMinimumFor = (s: {
  fiberMinimum: number | null;
  calorieTarget: number;
}) =>
  s.fiberMinimum ??
  clampFiberMinimum((s.calorieTarget / 1000) * FiberMinimum.G_PER_1000_KCAL);
