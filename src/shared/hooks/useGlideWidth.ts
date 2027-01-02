import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

import { useReduceMotion } from './useReduceMotion';

const FILL_MS = 750;

/**
 * A 0–1 fraction as a percentage width that glides to each new value. It starts at the value it's
 * given, so opening a screen replays nothing.
 */
export function useGlideWidth(fraction: number) {
  const still = useReduceMotion();
  const value = useRef(new Animated.Value(fraction)).current;

  useEffect(() => {
    if (still) {
      value.setValue(fraction);
      return;
    }
    const glide = Animated.timing(value, {
      toValue: fraction,
      duration: FILL_MS,
      easing: Easing.out(Easing.cubic),
      // Width is layout, which the native driver can't animate.
      useNativeDriver: false,
    });
    glide.start();
    return () => glide.stop();
  }, [fraction, still, value]);

  return value.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });
}
