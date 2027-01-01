import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';

import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import Flock from '@shared/components/Flock/Flock';
import LoadingBird from '@shared/components/LoadingBird/LoadingBird';
import { BirdSheet } from '@shared/models/birdSheet';

/** Loops 0 → 1 over `ms`, offset by `start` so things on screen aren't in step. */
function useLap(start: number, ms: number) {
  const t = useRef(new Animated.Value(start)).current;
  useEffect(() => {
    const lap = (duration: number) =>
      Animated.timing(t, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver: true,
      });
    const reset = Animated.timing(t, {
      toValue: 0,
      duration: 0,
      useNativeDriver: true,
    });
    const run = Animated.sequence([
      lap(ms * (1 - start)),
      reset,
      Animated.loop(Animated.sequence([lap(ms), reset])),
    ]);
    run.start();
    return () => run.stop();
  }, [t, start, ms]);
  return t;
}

class Scene {
  // The big tern beats a little quicker than the sprite's own pace, and rides up and down with it.
  static readonly BEAT_MS = 750;
  static readonly BOB = 2;
  static readonly STREAKS: Streak[] = [
    { start: 0.1, ms: 1900, top: 0.43, length: 70 },
    { start: 0.55, ms: 2500, top: 0.52, length: 110 },
    { start: 0.8, ms: 1600, top: 0.6, length: 50 },
  ];
}

/** A faint line of wind sliding the other way, so the main bird seems to be moving forward. */
type Streak = { start: number; ms: number; top: number; length: number };

function WindStreak({
  streak,
  width,
  height,
}: {
  streak: Streak;
  width: number;
  height: number;
}) {
  const s = useStyles();
  const t = useLap(streak.start, streak.ms);
  const translateX = t.interpolate({
    inputRange: [0, 1],
    outputRange: [width, -streak.length],
  });
  const opacity = t.interpolate({
    inputRange: [0, 0.15, 0.85, 1],
    outputRange: [0, 0.35, 0.35, 0],
  });
  return (
    <Animated.View
      pointerEvents='none'
      style={[
        s.streak,
        {
          top: height * streak.top,
          width: streak.length,
          opacity,
          transform: [{ translateX }],
        },
      ]}
    />
  );
}

/** With reduce motion, one still bird. */
export default function LoadingScene({ background }: { background?: string }) {
  const { colors } = useTheme();
  const s = useStyles();
  const { width, height } = useWindowDimensions();
  const still = useReduceMotion();
  const paper = background ?? colors.paper;
  return (
    <View style={[s.screen, { backgroundColor: paper }]}>
      {still
        ? null
        : Scene.STREAKS.map((streak, i) => (
            <WindStreak
              key={`wind-${i}`}
              streak={streak}
              width={width}
              height={height}
            />
          ))}
      <Flock width={width} height={height} />
      <LoadingBird
        size={72}
        backing={BirdSheet.CHEEK}
        beatMs={Scene.BEAT_MS}
        bob={Scene.BOB}
      />
    </View>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    streak: {
      position: 'absolute',
      left: 0,
      height: 2,
      borderRadius: 1,
      backgroundColor: colors.dove,
    },
  }),
);
