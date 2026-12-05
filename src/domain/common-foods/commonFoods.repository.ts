import type { CommonFood } from './models/commonFoods';
import { commonFoodsSeed } from './commonFoods.seed';

/** Same for everyone; re-downloaded only when `version` changes. */
export interface CommonFoodsRepository {
  /** An opaque version of the list; null when there is no list yet. */
  version(): Promise<string | null>;
  loadAll(): Promise<CommonFood[]>;
  /** The list ships in the app, so there is no copy to keep. */
  inApp?: boolean;
}

export function createMemoryCommonFoodsRepository(
  foods: CommonFood[] = commonFoodsSeed,
  version = 'seed-1',
): CommonFoodsRepository {
  return {
    version: async () => version,
    loadAll: async () => [...foods],
  };
}
