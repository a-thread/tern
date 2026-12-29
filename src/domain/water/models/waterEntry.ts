/** One drink. `oz` is US fluid ounces (millilitres are a display choice); `loggedOn` is the local day (YYYY-MM-DD). */
export type WaterEntry = {
  id: string;
  oz: number;
  loggedOn: string;
  loggedAt: string;
};

export class WaterLimits {
  /** The largest single drink the database accepts (a little over 5 litres). */
  static readonly MAX_DRINK_OZ = 170;

  static readonly MIN_DRINK_OZ = 0.1;
}

export const round2 = (n: number) => Math.round(n * 100) / 100;

export function isValidDrink(oz: number): boolean {
  return (
    Number.isFinite(oz) &&
    oz >= WaterLimits.MIN_DRINK_OZ &&
    oz <= WaterLimits.MAX_DRINK_OZ
  );
}

export function dayTotal(entries: readonly WaterEntry[], day: string): number {
  return round2(
    entries.reduce((sum, e) => (e.loggedOn === day ? sum + e.oz : sum), 0),
  );
}

export function totalsByDay(
  entries: readonly WaterEntry[],
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const e of entries)
    out[e.loggedOn] = round2((out[e.loggedOn] ?? 0) + e.oz);
  return out;
}

export function waterProgress(oz: number, goalOz: number): number {
  return goalOz > 0 ? Math.min(oz / goalOz, 1) : 0;
}

export function lastDrink(
  entries: readonly WaterEntry[],
  day: string,
): WaterEntry | undefined {
  let last: WaterEntry | undefined;
  for (const e of entries) {
    if (e.loggedOn === day && (!last || e.loggedAt >= last.loggedAt)) last = e;
  }
  return last;
}
