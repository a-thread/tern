import { useLayoutEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

import { useReduceMotion } from '@shared/hooks/useReduceMotion';

/** Runs 0 → 1 on mount and whenever `key` changes; stays at 1 with reduce motion on. */
export function useEntrance(key: string | number = 0, duration = 750) {
  const still = useReduceMotion();
  const t = useRef(new Animated.Value(still ? 1 : 0)).current;
  // A tab coming back re-runs layout effects, and what already played stays.
  const finishedKey = useRef<string | number | null>(null);

  // Before paint: on a new key, an effect would show one frame at full size first.
  useLayoutEffect(() => {
    if (still) {
      t.setValue(1);
      return;
    }
    if (finishedKey.current === key) return;
    finishedKey.current = null;
    t.setValue(0);
    const run = Animated.timing(t, {
      toValue: 1,
      duration,
      easing: Easing.linear,
      useNativeDriver: true,
    });
    run.start(({ finished }) => {
      if (finished) finishedKey.current = key;
    });
    return () => run.stop();
  }, [key, still, duration, t]);

  return t;
}
