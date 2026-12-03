import { nextPollMs, SyncTiming } from './syncTiming';

const MINUTE = 60_000;

describe('nextPollMs', () => {
  it('doubles the wait while nothing changes, up to the slowest', () => {
    expect(nextPollMs(MINUTE, false)).toBe(2 * MINUTE);
    expect(nextPollMs(8 * MINUTE, false)).toBe(SyncTiming.MAX_POLL_MS);
    expect(nextPollMs(SyncTiming.MAX_POLL_MS, false)).toBe(
      SyncTiming.MAX_POLL_MS,
    );
  });

  it('resets once something changed', () => {
    expect(nextPollMs(8 * MINUTE, true)).toBe(SyncTiming.INITIAL_POLL_MS);
  });
});
