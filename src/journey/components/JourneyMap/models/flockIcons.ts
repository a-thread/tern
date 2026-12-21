/** Sizes for the flock's terns (their looks are in `FlockLooks`) and the names under them. */
export class FlockIcons {
  /** Each silhouette's width on screen, in points; they're square. */
  static readonly SIZE = 16;
  /** How far below the bird's middle its name's pill starts, and the most room it gets. */
  static readonly NAME_BELOW = 10;
  static readonly NAME_W = 96;
  /** A friend who's resting is drawn fainter, the way rest days read in driftwood elsewhere. */
  static readonly RESTING_OPACITY = 0.55;
  /**
   * Where friends fly around the shared bird, in bird widths: a loose, leaderless cluster,
   * spaced so each friend's name fits under their bird.
   */
  static readonly SPOTS = [
    { x: -2.2, y: 1.8 },
    { x: 2.1, y: 2.1 },
    { x: -0.4, y: 3.6 },
    { x: 2.9, y: -1.1 },
    { x: -3.3, y: -0.8 },
    { x: 1.3, y: 4.9 },
    { x: -2.6, y: 5.0 },
    { x: 3.9, y: 3.6 },
  ];
}
