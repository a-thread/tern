export interface Star {
  /** Across and down the sky, 0 to 1. */
  x: number;
  y: number;
  size: number;
}

export class StarField {
  static readonly COUNT = 42;
  /** Stars twinkle in this many groups, each on its own loop. */
  static readonly GROUPS = 3;

  /** The same sky every time: stars that moved between visits would read as a glitch. */
  static readonly STARS: readonly Star[] = Array.from(
    { length: StarField.COUNT },
    (_, i) => ({
      // Multiples of irrational numbers spread the points without clumps.
      x: (i * 0.618034) % 1,
      y: (i * 0.754878 + 0.13) % 1,
      size: 1 + (i % 4) * 0.5,
    }),
  );
}
