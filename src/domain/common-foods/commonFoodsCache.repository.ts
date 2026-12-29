import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CommonFood } from './models/commonFoods';

export type CachedCommonFoods = { version: string; foods: CommonFood[] };

const KEY = 'tern.commonFoods';

const isCached = (v: unknown): v is CachedCommonFoods =>
  !!v &&
  typeof (v as CachedCommonFoods).version === 'string' &&
  Array.isArray((v as CachedCommonFoods).foods);

/** The downloaded list, kept on this phone only. */
export const storedCommonFoods = {
  /** Null before the first download, or when what's saved isn't a list. */
  load: async (): Promise<CachedCommonFoods | null> => {
    const raw = await AsyncStorage.getItem(KEY);
    const stored: unknown = raw ? JSON.parse(raw) : null;
    return isCached(stored) ? stored : null;
  },
  save: (copy: CachedCommonFoods) =>
    AsyncStorage.setItem(KEY, JSON.stringify(copy)),
};
