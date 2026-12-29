import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';

import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { Icon } from '@shared/components/ui';
import { radius } from '@shared/theme';

/** The snowflake on a day a streak freeze covered: it spins in and sends out one frost ripple. */
export function FrostMark({
  size,
  replayKey,
  delay,
}: {
  size: number;
  replayKey: number;
  delay: number;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  const still = useReduceMotion();
  const pop = useRef(new Animated.Value(0)).current;
  const ripple = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (still) {
      pop.setValue(1);
      ripple.setValue(1);
      return;
    }
    pop.setValue(0);
    ripple.setValue(0);
    const animation = Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(pop, {
          toValue: 1,
          duration: 500,
          easing: Easing.out(Easing.back(2)),
          useNativeDriver: true,
        }),
        Animated.timing(ripple, {
          toValue: 1,
          duration: 900,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ]);
    animation.start();
    return () => animation.stop();
  }, [replayKey, delay, pop, ripple, still]);

  return (
    <>
      <Animated.View
        style={[
          s.ripple,
          {
            opacity: ripple.interpolate({
              inputRange: [0, 0.2, 1],
              outputRange: [0, 0.8, 0],
            }),
            transform: [
              {
                scale: ripple.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.8, 1.5],
                }),
              },
            ],
          },
        ]}
      />
      <Animated.View
        testID='frost-mark'
        style={[
          s.center,
          {
            opacity: pop,
            transform: [
              { scale: pop },
              {
                rotate: pop.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['-120deg', '0deg'],
                }),
              },
            ],
          },
        ]}
      >
        <Icon name='snowflake' size={size} color={colors.glacierDeep} />
      </Animated.View>
    </>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    center: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      pointerEvents: 'none',
    },
    ripple: {
      ...StyleSheet.absoluteFill,
      borderRadius: radius.pill,
      borderWidth: 1.5,
      borderColor: colors.glacierDeep,
      pointerEvents: 'none',
    },
  }),
);
