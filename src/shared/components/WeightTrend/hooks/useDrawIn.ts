import { useLayoutEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

import { useReduceMotion } from '@shared/hooks/useReduceMotion';

const DRAW_MS = 1300;

/** Runs 0 → 1 on mount and whenever `key` changes; stays at 1 with reduce motion on. */
export function useDrawIn(key: string): Animated.Value {
  const still = useReduceMotion();
  const drawn = useRef(new Animated.Value(still ? 1 : 0)).current;
  const finishedKey = useRef<string | null>(null);

  // One layout effect, for two reasons: a new set of points never shows finished for a frame
  // first, and a frozen tab re-runs only layout effects, so a reset elsewhere would stay blank.
  useLayoutEffect(() => {
    if (still) {
      drawn.setValue(1);
      return;
    }
    if (finishedKey.current === key) return;
    finishedKey.current = null;
    drawn.setValue(0);
    const run = Animated.timing(drawn, {
      toValue: 1,
      duration: DRAW_MS,
      easing: Easing.linear,
      // SVG props, as with the app's other drawn lines.
      useNativeDriver: false,
    });
    run.start(({ finished }) => {
      if (finished) finishedKey.current = key;
    });
    return () => run.stop();
  }, [key, still, drawn]);

  return drawn;
}
