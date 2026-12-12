/** A stretch of the day, in minutes after midnight; it may run past midnight. */
export type QuietHours = { from: number; to: number };

export const inQuietHours = (minutes: number, { from, to }: QuietHours) =>
  from <= to
    ? minutes >= from && minutes < to
    : minutes >= from || minutes < to;
