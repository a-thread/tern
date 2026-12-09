import type { CommonFoodsRepository } from './commonFoods.repository';
import type { CommonFood } from './models/commonFoods';

/**
 * The published list's version (a hash of it), so signing in doesn't download the same list
 * again. A test checks it against commonFoods.json.
 */
export const BUNDLED_VERSION = '2242b8b3eb97cc19';

/** The full list, shipped in the app: the shared table needs a sign-in, and search is free. */
export function createBundledCommonFoodsRepository(): CommonFoodsRepository {
  return {
    version: async () => BUNDLED_VERSION,
    // Required here, not imported, so launches that don't need it don't load it.
    loadAll: async () => require('./commonFoods.json') as CommonFood[],
    inApp: true,
  };
}
