import { HealthAccess } from './models/healthAccess';
import { HealthAppState } from './models/healthAppState';
import { grantsOf, type HealthGrants, HealthType } from './models/healthType';

export interface HealthAppRepository {
  state(): Promise<HealthAppState>;
  openStore(): Promise<void>;
  openSettings(): Promise<void>;
  /** Asks to read all of `types` at once; resolves to what each is now. */
  askToRead(types: HealthType[]): Promise<HealthGrants>;
}

export function createMemoryHealthAppRepository(
  state: HealthAppState = HealthAppState.Ready,
): HealthAppRepository & { opened: number; settingsOpened: number } {
  const repo = {
    opened: 0,
    settingsOpened: 0,
    state: async () => state,
    askToRead: async (types: HealthType[]) =>
      grantsOf(types, () => HealthAccess.Connected),
    openStore: async () => {
      repo.opened++;
    },
    openSettings: async () => {
      repo.settingsOpened++;
    },
  };
  return repo;
}
