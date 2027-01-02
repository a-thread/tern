import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useReduceMotion } from '@shared/hooks/useReduceMotion';

class Ribbons {
  /** It ripples this long and is gone, rather than running for as long as Today is open. */
  static readonly MS = 10_000;
  static readonly ALL = [
    {
      color: '#8FD9C4',
      width: 16,
      opacity: 0.4,
      sway: 18,
      d: 'M-20 36C40 8 90 56 150 30S260 14 320 34',
    },
    {
      color: '#B3A4E0',
      width: 11,
      opacity: 0.35,
      sway: -22,
      d: 'M-20 52C50 30 100 66 170 46S270 30 320 52',
    },
    {
      color: '#6FD0E0',
      width: 7,
      opacity: 0.3,
      sway: 26,
      d: 'M-20 22C60 0 110 38 180 16S270 4 320 20',
    },
  ];
}

/** Northern lights across the top of the hero on a goal day. Still with reduce motion on. */
export function Aurora({ replayKey = 0 }: { replayKey?: number }) {
  const still = useReduceMotion();
  const t = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (still) return;
    t.setValue(0);
    const ripple = Animated.timing(t, {
      toValue: 1,
      duration: Ribbons.MS,
      easing: Easing.linear,
      useNativeDriver: true,
      isInteraction: false,
    });
    ripple.start();
    return () => ripple.stop();
  }, [replayKey, still, t]);

  return (
    <View
      testID='aurora'
      style={s.sky}
      pointerEvents='none'
      accessibilityElementsHidden
      importantForAccessibility='no-hide-descendants'
    >
      {Ribbons.ALL.map((ribbon) => (
        <Animated.View
          key={ribbon.color}
          style={[
            StyleSheet.absoluteFill,
            still
              ? null
              : {
                  opacity: t.interpolate({
                    inputRange: [0, 0.12, 0.75, 1],
                    outputRange: [0, 1, 1, 0],
                  }),
                  transform: [
                    {
                      translateX: t.interpolate({
                        inputRange: [0, 0.33, 0.66, 1],
                        outputRange: [0, ribbon.sway, -ribbon.sway, 0],
                      }),
                    },
                    {
                      scaleY: t.interpolate({
                        inputRange: [0, 0.25, 0.5, 0.75, 1],
                        outputRange: [0.8, 1.15, 0.9, 1.1, 1],
                      }),
                    },
                  ],
                },
          ]}
        >
          <Svg
            width='100%'
            height='100%'
            viewBox='0 0 300 80'
            preserveAspectRatio='none'
          >
            <Path
              d={ribbon.d}
              fill='none'
              stroke={ribbon.color}
              strokeWidth={ribbon.width}
              strokeOpacity={ribbon.opacity}
              strokeLinecap='round'
            />
          </Svg>
        </Animated.View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  // Only the upper part: the count and the line under it stay on clear sky.
  sky: { position: 'absolute', top: 0, left: 0, right: 0, height: 80 },
});
