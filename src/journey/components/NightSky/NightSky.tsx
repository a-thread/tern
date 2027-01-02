import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';

import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { StarField } from './models/starField';

class Timing {
  /** One dim and brighten, per group: uneven, so the groups never fall into step. */
  static readonly TWINKLE_MS = [2600, 3400, 4300];
  static readonly SHOOT_EVERY_MS = 7000;
  static readonly SHOOT_MS = 900;
}

/** 0 → 1 over and over on the native thread; rests at 0 while not running. */
function useLoop(ms: number, running: boolean) {
  const clock = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    clock.setValue(0);
    if (!running) return;
    const loop = Animated.loop(
      Animated.timing(clock, {
        toValue: 1,
        duration: ms,
        easing: Easing.linear,
        useNativeDriver: true,
        // It never ends, so it mustn't hold back whatever waits for animations to finish.
        isInteraction: false,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [clock, ms, running]);
  return clock;
}

function Twinkle({ group, running }: { group: number; running: boolean }) {
  const clock = useLoop(Timing.TWINKLE_MS[group], running);
  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        {
          opacity: clock.interpolate({
            inputRange: [0, 0.5, 1],
            outputRange: [0.8, 0.2, 0.8],
          }),
        },
      ]}
    >
      {StarField.STARS.filter((_, i) => i % StarField.GROUPS === group).map(
        ({ x, y, size }) => (
          <View
            key={`${x} ${y}`}
            style={[
              s.star,
              {
                left: `${x * 100}%`,
                top: `${y * 100}%`,
                width: size,
                height: size,
                borderRadius: size / 2,
              },
            ]}
          />
        ),
      )}
    </Animated.View>
  );
}

function ShootingStar() {
  const clock = useLoop(Timing.SHOOT_EVERY_MS, true);
  // Out of sight for most of each lap, then one quick streak down to the left.
  const from = 1 - Timing.SHOOT_MS / Timing.SHOOT_EVERY_MS;
  const along = (outputRange: number[]) =>
    clock.interpolate({ inputRange: [0, from, 1], outputRange });
  return (
    <Animated.View
      testID='shooting-star'
      style={[
        s.shooting,
        {
          opacity: clock.interpolate({
            inputRange: [0, from, from + 0.02, 1],
            outputRange: [0, 0, 0.9, 0],
          }),
          transform: [
            { translateX: along([0, 0, -150]) },
            { translateY: along([0, 0, 70]) },
            // Along the way it travels.
            { rotate: '-25deg' },
          ],
        },
      ]}
    />
  );
}

/** Stars behind Journey's hero. With Reduce Motion on they hold still and none shoot. */
export function NightSky() {
  const still = useReduceMotion();
  const focused = useIsFocused();
  const running = focused && !still;
  return (
    <View
      testID='night-sky'
      style={s.sky}
      pointerEvents='none'
      accessibilityElementsHidden
      importantForAccessibility='no-hide-descendants'
    >
      {Array.from({ length: StarField.GROUPS }, (_, group) => (
        <Twinkle key={group} group={group} running={running} />
      ))}
      {running ? <ShootingStar /> : null}
    </View>
  );
}

const s = StyleSheet.create({
  sky: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  star: { position: 'absolute', backgroundColor: '#fff' },
  shooting: {
    position: 'absolute',
    right: '8%',
    top: '6%',
    width: 34,
    height: 1.5,
    borderRadius: 1,
    backgroundColor: '#fff',
  },
});
