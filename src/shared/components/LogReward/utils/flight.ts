export const between = (lo: number, hi: number) =>
  lo + Math.random() * (hi - lo);

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const easeOut = (t: number) => 1 - (1 - t) * (1 - t);

/** A piece's own 0 to 1, for one that starts at `start` and lasts `length` of the burst. */
export const local = (t: number, start: number, length: number) =>
  clamp01((t - start) / length);

/** Fades in quickly, holds, then fades out; 0 outside its own time. */
export const appear = (u: number, fadeFrom = 0.7) =>
  u <= 0 || u >= 1 ? 0 : Math.min(1, u / 0.12, (1 - u) / (1 - fadeFrom));
