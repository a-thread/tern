import { useEffect, useLayoutEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

import { useReduceMotion } from '@shared/hooks/useReduceMotion';

const DRAW_MS = 1300;

/** Runs 0 → 1 on mount and whenever `key` changes; stays at 1 with reduce motion on. */
export function useDrawIn(key: string): Animated.Value {
  const still = useReduceMotion();
  const drawn = useRef(new Animated.Value(still ? 1 : 0)).current;

  // Before paint, so a new set of points never shows finished for a frame first.
  useLayoutEffect(() => {
    drawn.setValue(still ? 1 : 0);
  }, [key, still, drawn]);

  useEffect(() => {
    if (still) return;
    const run = Animated.timing(drawn, {
      toValue: 1,
      duration: DRAW_MS,
      easing: Easing.linear,
      // SVG props, as with the app's other drawn lines.
      useNativeDriver: false,
    });
    run.start();
    return () => run.stop();
  }, [key, still, drawn]);

  return drawn;
}
