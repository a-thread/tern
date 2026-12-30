export class ChartEdge {
  /** Kept clear at each end, so a dot on the first or last point isn't cut off. */
  static readonly INSET = 7;

  /** Where point `i` of `count` sits across a chart `width` wide; a lone point is centred. */
  static x(i: number, count: number, width: number): number {
    if (count < 2) return width / 2;
    return ChartEdge.INSET + (i / (count - 1)) * (width - 2 * ChartEdge.INSET);
  }
}
