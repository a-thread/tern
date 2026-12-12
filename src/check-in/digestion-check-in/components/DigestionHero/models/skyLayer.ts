/** The sky is drawn on this grid and scaled to the card's width. */
export class SkyGrid {
  static readonly WIDTH = 300;
  static readonly HEIGHT = 190;
  static readonly VIEW = `0 0 ${SkyGrid.WIDTH} ${SkyGrid.HEIGHT}`;
}

export type LayerProps = {
  /** 1 to 5, or null before a pick. */
  rating: number | null;
  /** Points per grid unit. */
  unit: number;
  /** Reduce motion: nothing loops or glides. */
  still: boolean;
};
