import { HealthAppState } from './models/healthAppState';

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
