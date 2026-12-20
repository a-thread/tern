import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

export const GLIDE_MS = 650;

/** A value that glides to `to` when it changes, or jumps there with `still`. */
export function useEased(to: number, still: boolean): Animated.Value {
  const value = useRef(new Animated.Value(to)).current;
  useEffect(() => {
    if (still) {
      value.setValue(to);
      return;
    }
    const glide = Animated.timing(value, {
      toValue: to,
      duration: GLIDE_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    glide.start();
    return () => glide.stop();
  }, [to, still, value]);
  return value;
}
