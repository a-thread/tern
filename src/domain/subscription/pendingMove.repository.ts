import AsyncStorage from '@react-native-async-storage/async-storage';

import type { PendingMove } from './models/purchaseMove';

const KEY = 'tern:plus:pending-move';

export const storedPendingMove: PendingMove = {
  get: () => AsyncStorage.getItem(KEY),
  set: (userId) => AsyncStorage.setItem(KEY, userId),
  clear: () => AsyncStorage.removeItem(KEY),
};
