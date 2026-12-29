import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'tern:waypoints:last-seen';

/** The total as of the last visit to Waypoints, kept on this phone only. */
export const storedLastSeenTotal = {
  /** Null if never opened or unreadable. */
  load: async (): Promise<number | null> => {
    const raw = await AsyncStorage.getItem(KEY);
    const total = raw === null ? NaN : Number(raw);
    return Number.isFinite(total) ? total : null;
  },
  save: (total: number) => AsyncStorage.setItem(KEY, String(total)),
};
