/** Postgres and the phone write times differently ("+00:00", microseconds), so compare as times. */
export const later = (a: string | null, b: string) =>
  a === null || Date.parse(b) > Date.parse(a) ? new Date(b).toISOString() : a;

/** The cursor moved back `ms`, or null (from the start) when there is none. */
export const lookBack = (cursor: string | null, ms: number) =>
  cursor === null ? null : new Date(Date.parse(cursor) - ms).toISOString();
