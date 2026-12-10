/**
 * Whether the phone's health app itself is there to read from.
 * - `ready`: installed and up to date.
 * - `not-installed`: Health Connect is missing (Android 13 and earlier), and can be installed.
 * - `needs-update`: Health Connect is installed but too old to read from.
 * - `unavailable`: no health app on this device or build, and nothing to install.
 */
export enum HealthAppState {
  Ready = 'ready',
  NotInstalled = 'not-installed',
  NeedsUpdate = 'needs-update',
  Unavailable = 'unavailable',
}

export interface HealthAppRepository {
  state(): Promise<HealthAppState>;
  /** Opens the store page to install or update the health app. */
  openStore(): Promise<void>;
}

export function createMemoryHealthAppRepository(
  state: HealthAppState = HealthAppState.Ready,
): HealthAppRepository & { opened: number } {
  const repo = {
    opened: 0,
    state: async () => state,
    openStore: async () => {
      repo.opened++;
    },
  };
  return repo;
}
