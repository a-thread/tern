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
import { BEAT_KEYS, Wingbeat } from '../BirdArt/models/wingbeat';

interface LoadingBirdProps {
  /** Width of the bird in points. The footprint is a square this size; the wings sweep past it vertically. */
  size?: number;
  /** Flat colour for the silhouette. Leave out to keep the sprite's own orange. */
  color?: string;
  /** The colour behind the bird, when things fly past it. */
  backing?: string;
  label?: string;
  style?: StyleProp<ViewStyle>;
}

export default function LoadingBird({
  size = 56,
  color,
  backing,
  label = t('shared.loadingBird.loading'),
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
        duration: Wingbeat.BEAT_MS,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    run.start();
    return () => run.stop();
  }, [beat, still]);

  const frame = beat.interpolate({
    inputRange: BEAT_KEYS.at,
    outputRange: BEAT_KEYS.values,
  });

  return (
    <View
      accessible
      accessibilityRole='progressbar'
      accessibilityLabel={label}
      style={[styles.container, { width: size, height: size }, style]}
    >
      <BirdArt size={size} color={color} backing={backing} frame={frame} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
