import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

import { useReduceMotion } from './useReduceMotion';

const FILL_MS = 750;

/** A 0–1 fraction as a percentage width that fills from empty, then glides to each new value. */
export function useGlideWidth(fraction: number) {
  const still = useReduceMotion();
  const value = useRef(new Animated.Value(still ? fraction : 0)).current;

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
