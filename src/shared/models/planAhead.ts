/** How far ahead meals can be planned. */
export class PlanAhead {
  static readonly DAYS = 14;

  /** A plan in progress survives a quick look at a recipe in another app, not a return hours later. */
  static readonly KEEP_AWAY_MS = 10 * 60 * 1000;
}
