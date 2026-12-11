import { HealthAppState } from './models/healthAppState';

export interface HealthAppRepository {
  state(): Promise<HealthAppState>;
  /** Opens the store page to install or update the health app. */
  openStore(): Promise<void>;
  /** Opens the health app's own settings, where a refused permission can be turned on. */
  openSettings(): Promise<void>;
}

export function createMemoryHealthAppRepository(
  state: HealthAppState = HealthAppState.Ready,
): HealthAppRepository & { opened: number; settingsOpened: number } {
  const repo = {
    opened: 0,
    settingsOpened: 0,
    state: async () => state,
    openStore: async () => {
      repo.opened++;
    },
    openSettings: async () => {
      repo.settingsOpened++;
    },
  };
  return repo;
}
