import { useEffect, useRef, useState } from 'react';
import { Animated } from 'react-native';

import { useReduceMotion } from '@/shared/hooks/useReduceMotion';

/**
 * A quick scale dip and settle each time `picked` turns true, and a `burst`
 * count that goes up with it. A choice already picked on mount stays still.
 */
export function usePickPop(picked: boolean, enabled: boolean) {
  const scale = useRef(new Animated.Value(1)).current;
  const wasPicked = useRef(picked);
  const still = useReduceMotion();
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    const justPicked = picked && !wasPicked.current;
    wasPicked.current = picked;
    if (!justPicked || !enabled || still) return;
    scale.setValue(0.9);
    setBurst((n) => n + 1);
    // Enough friction for one small overshoot; the burst does the showing off.
    const pop = Animated.spring(scale, {
      toValue: 1,
      friction: 7,
      tension: 200,
      useNativeDriver: true,
    });
    pop.start();
    return () => {
      pop.stop();
      scale.setValue(1);
    };
  }, [picked, enabled, still, scale]);

  return { scale, burst };
}
