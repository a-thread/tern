import React from 'react';
import { Platform } from 'react-native';
import {
  SafeAreaInsetsContext,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import { space } from '@shared/theme';

/** An iOS sheet already starts below the status bar, but its screens are told the window's inset. */
export function SheetInsets({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <SafeAreaInsetsContext.Provider
      value={Platform.OS === 'ios' ? { ...insets, top: space.lg } : insets}
    >
      {children}
    </SafeAreaInsetsContext.Provider>
  );
}
