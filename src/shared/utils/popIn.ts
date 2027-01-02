import type { Animated } from 'react-native';

class PopIn {
  /** The share of the entrance spent staggering; the rest is each item's own pop. */
  static readonly SPREAD = 0.55;
  static readonly OVERSHOOT = 1.08;
}

/**
 * Item `i` of `n`'s scale along an entrance: nothing, a little past full, then full.
 * Keyframes, not an easing, so it runs on the native driver.
 */
export function popIn(t: Animated.Value, i: number, n: number) {
  const start = n > 1 ? (i / (n - 1)) * PopIn.SPREAD : 0;
  const length = 1 - PopIn.SPREAD;
  return t.interpolate({
    inputRange: [start, start + length * 0.75, start + length],
    outputRange: [0.001, PopIn.OVERSHOOT, 1],
    extrapolate: 'clamp',
  });
}
