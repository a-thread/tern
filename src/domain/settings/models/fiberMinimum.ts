/** An optional daily fiber floor in grams: where it starts and the range it can take. */
export class FiberMinimum {
  static readonly DEFAULT_G = 25;

  static readonly MIN_G = 5;

  static readonly MAX_G = 70;
}

/** Keeps a minimum whole and within range. */
export const clampFiberMinimum = (g: number) =>
  Math.min(Math.max(Math.round(g), FiberMinimum.MIN_G), FiberMinimum.MAX_G);
