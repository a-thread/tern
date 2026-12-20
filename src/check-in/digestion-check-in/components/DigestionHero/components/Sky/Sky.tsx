import React from 'react';
import { Animated, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { useEased } from '@shared/hooks/useEased';

/** One rating's gradient, faded in and out. */
export function Sky({
  colors,
  shown,
  still,
}: {
  colors: { top: string; bottom: string };
  shown: boolean;
  still: boolean;
}) {
  const opacity = useEased(shown ? 1 : 0, still);
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity }]}>
      <LinearGradient
        colors={[colors.top, colors.bottom]}
        style={StyleSheet.absoluteFill}
      />
    </Animated.View>
  );
}
