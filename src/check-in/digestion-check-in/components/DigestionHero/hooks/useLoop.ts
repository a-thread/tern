import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

/**
 * Runs 0 to 1 over `ms`, again and again, while `on`. `yoyo` runs back instead of starting over.
 * Rests at 0 when off.
 */
export function useLoop(
  ms: number,
  on: boolean,
  { delay = 0, yoyo = false }: { delay?: number; yoyo?: boolean } = {},
): Animated.Value {
  const value = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!on) return;
    const to = (toValue: number) =>
      Animated.timing(value, {
        toValue,
        duration: ms,
        easing: yoyo ? Easing.inOut(Easing.sin) : Easing.linear,
        useNativeDriver: true,
      });
    const loop = Animated.loop(
      yoyo ? Animated.sequence([to(1), to(0)]) : to(1),
    );
    const run = Animated.sequence([Animated.delay(delay), loop]);
    run.start();
    return () => {
      run.stop();
      value.setValue(0);
    };
  }, [ms, on, delay, yoyo, value]);
  return value;
}
