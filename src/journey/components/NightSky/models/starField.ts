export interface Star {
  /** Across and down the sky, 0 to 1. */
  x: number;
  y: number;
  size: number;
  /** Which twinkle loop it is on. */
  group: number;
}

/** A fixed stand-in for a random number, 0 to 1. */
function noise(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

export class StarField {
  /** Stars twinkle in this many groups, each on its own loop. */
  static readonly GROUPS = 3;
  static readonly COLUMNS = 6;
  static readonly ROWS = 7;

  /**
   * One star somewhere in each cell of a grid, so they neither clump nor line up. The same sky
   * every time: stars that moved between visits would read as a glitch.
   */
  static readonly STARS: readonly Star[] = Array.from(
    { length: StarField.COLUMNS * StarField.ROWS },
    (_, i) => {
      const column = i % StarField.COLUMNS;
      const row = Math.floor(i / StarField.COLUMNS);
      return {
        x: (column + 0.08 + 0.84 * noise(i + 1)) / StarField.COLUMNS,
        y: (row + 0.08 + 0.84 * noise(i + 101)) / StarField.ROWS,
        size: 1 + Math.floor(noise(i + 201) * 4) * 0.5,
        group: Math.floor(noise(i + 301) * StarField.GROUPS),
      };
    },
  );
}
