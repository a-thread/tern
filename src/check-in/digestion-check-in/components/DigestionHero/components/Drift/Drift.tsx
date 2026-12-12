import React from 'react';
import { Animated, StyleSheet } from 'react-native';

import { useLoop } from '../../hooks/useLoop';

/** A slow sway, `reach` grid units to either side. */
export function Drift({
  ms,
  reach,
  unit,
  still,
  children,
}: {
  ms: number;
  reach: number;
  unit: number;
  still: boolean;
  children: React.ReactNode;
}) {
  const sway = useLoop(ms, !still, { yoyo: true });
  const translateX = sway.interpolate({
    inputRange: [0, 1],
    outputRange: [still ? 0 : -reach * unit, still ? 0 : reach * unit],
  });
  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, { transform: [{ translateX }] }]}
    >
      {children}
    </Animated.View>
  );
}
