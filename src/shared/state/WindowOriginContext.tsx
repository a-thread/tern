import React, { createContext, useContext, useRef } from 'react';
import { StyleSheet, View, type HostInstance } from 'react-native';

type OriginRef = React.RefObject<HostInstance | null>;

/** Optional (`createContext`): null outside the app root, as in tests, where nothing shifts. */
export const WindowOriginContext = createContext<OriginRef | null>(null);

/**
 * A view at the very top-left of the app's window. Android phones disagree on whether
 * measureInWindow counts the status bar, so overlays measure against this in the same window.
 */
export function WindowOrigin({ children }: { children: React.ReactNode }) {
  const ref = useRef<HostInstance>(null);
  return (
    <WindowOriginContext.Provider value={ref}>
      {/* collapsable={false}: Android would otherwise flatten a plain view away. */}
      <View ref={ref} collapsable={false} style={s.root}>
        {children}
      </View>
    </WindowOriginContext.Provider>
  );
}

/** The app root's ref, or null outside it. */
export function useWindowOrigin(): OriginRef | null {
  return useContext(WindowOriginContext);
}

const s = StyleSheet.create({ root: { flex: 1 } });
