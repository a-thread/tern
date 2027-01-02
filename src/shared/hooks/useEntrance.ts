import { createContext, useContext, useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

import { useReduceMotion } from './useReduceMotion';

/** A screen bumps this to have the charts inside it play their entrance again. */
export const EntranceReplayContext = createContext(0);

/** Runs 0 → 1 on mount and whenever `key` changes; stays at 1 with reduce motion on. */
export function useEntrance(key: string | number = 0, duration = 750) {
  const replay = useContext(EntranceReplayContext);
  const still = useReduceMotion();
  const t = useRef(new Animated.Value(still ? 1 : 0)).current;

  useEffect(() => {
    if (still) {
      t.setValue(1);
      return;
    }
    t.setValue(0);
    const run = Animated.timing(t, {
      toValue: 1,
      duration,
      easing: Easing.linear,
      useNativeDriver: true,
    });
    run.start();
    return () => run.stop();
  }, [key, replay, still, duration, t]);

  return t;
}
