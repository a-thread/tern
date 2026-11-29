export class SyncTiming {
  static readonly WRITE_DEBOUNCE_MS = 2000;
  static readonly INITIAL_POLL_MS = 60_000;
  static readonly MAX_POLL_MS = 10 * 60_000;
}

/** Reset after changes; otherwise double the interval. */
export const nextPollMs = (lastMs: number, changed: boolean) =>
  changed
    ? SyncTiming.INITIAL_POLL_MS
    : Math.min(lastMs * 2, SyncTiming.MAX_POLL_MS);
