import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useReduceMotion } from '../../hooks/useReduceMotion';
import { t } from '../../i18n/i18n';
import BirdArt from '../BirdArt/BirdArt';
import { Wingbeat } from '../../models/wingbeat';

// One rise and fall per beat: low with the wings up, high once the downstroke has lifted it.
const BOB_KEYS = { at: [0, 0.25, 0.5, 0.75, 1], lift: [1, 0, -1, 0, 1] };

interface LoadingBirdProps {
  /** Width of the bird in points. The footprint is a square this size; the wings sweep past it vertically. */
  size?: number;
  /** Flat colour for the silhouette. Leave out to keep the sprite's own orange. */
  color?: string;
  /** Fills the art's holes, so the face shows and nothing flies through it. */
  backing?: string;
  label?: string;
  /** How long one wingbeat takes. */
  beatMs?: number;
  /** How far the body rises and falls each side of centre, in points. */
  bob?: number;
  style?: StyleProp<ViewStyle>;
}

export default function LoadingBird({
  size = 56,
  color,
  backing,
  label = t('shared.loadingBird.loading'),
  beatMs = Wingbeat.BEAT_MS,
  bob = 0,
  style,
}: LoadingBirdProps) {
  const still = useReduceMotion();
  const beat = useRef(new Animated.Value(0)).current;

  // The wingbeat runs on the native thread: no re-render per frame.
  useEffect(() => {
    beat.setValue(0);
    if (still) return;
    const run = Animated.loop(
      Animated.timing(beat, {
        toValue: 1,
        duration: beatMs,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    run.start();
    return () => run.stop();
  }, [beat, still, beatMs]);

  const frame = beat.interpolate({
    inputRange: Wingbeat.KEYS.at,
    outputRange: Wingbeat.KEYS.values,
  });
  const translateY = beat.interpolate({
    inputRange: BOB_KEYS.at,
    outputRange: BOB_KEYS.lift.map((lift) => (still ? 0 : lift * bob)),
  });

  return (
    <View
      accessible
      accessibilityRole='progressbar'
      accessibilityLabel={label}
      style={[styles.container, { width: size, height: size }, style]}
    >
      <Animated.View style={{ transform: [{ translateY }] }}>
        <BirdArt size={size} color={color} backing={backing} frame={frame} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
