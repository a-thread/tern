import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'tern:plus:pending-move';

/** The account a phone purchase still has to move to, kept until the store takes it. */
export interface PendingMove {
  get(): Promise<string | null>;
  set(userId: string): Promise<void>;
  clear(): Promise<void>;
}

export const storedPendingMove: PendingMove = {
  get: () => AsyncStorage.getItem(KEY),
  set: (userId) => AsyncStorage.setItem(KEY, userId),
  clear: () => AsyncStorage.removeItem(KEY),
};
