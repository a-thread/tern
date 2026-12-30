import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useReduceMotion } from '../../hooks/useReduceMotion';
import { t } from '../../i18n/i18n';

class BirdSprite {
  // bird-sprite.png: 16 frames, each 260 x 560 px, laid out horizontally (4160 x 560).
  // The beak is anchored at the same pixel in every cell, so the bird stays put.
  static readonly SPRITE = require('../../../../assets/bird-sprite.png');
  static readonly FRAME_ASPECT = 560 / 260;
  // The art leaves room in its cell, so it's drawn larger than the footprint, about its centre.
  static readonly ART_SCALE = 1.25;
  // One whole wingbeat, played straight through: how long each frame holds, quickest at the top.
  static readonly FRAME_MS = [
    40, 40, 40, 50, 70, 70, 60, 60, 60, 60, 70, 70, 50, 40, 40, 40,
  ];
  static readonly FRAME_COUNT = BirdSprite.FRAME_MS.length;
  static readonly BEAT_MS = BirdSprite.FRAME_MS.reduce((sum, ms) => sum + ms);
  // Each frame holds for its whole slot, then cuts to the next: two keys per frame.
  static readonly KEYS: number[] = BirdSprite.FRAME_MS.flatMap((ms, i) => {
    const from = BirdSprite.FRAME_MS.slice(0, i).reduce((sum, m) => sum + m, 0);
    return [from, from + ms - 0.05].map((at) => at / BirdSprite.BEAT_MS);
  });
}

interface LoadingBirdProps {
  /** Width of the bird in points. The footprint is a square this size; the wings sweep past it vertically. */
  size?: number;
  /** Flat colour for the silhouette. Leave out to keep the sprite's own orange. */
  color?: string;
  label?: string;
  style?: StyleProp<ViewStyle>;
  /** Wingbeat speed: 1 is normal, 1.2 a fifth faster. Birds on one screen shouldn't flap in step. */
  speed?: number;
  /** Wait this long (ms) before the first beat. */
  delay?: number;
  /** Hold this frame of the sprite (0–15) instead of beating, for a glide or a bank. */
  frame?: number;
  /** Scenery rather than a loading signal: left out for screen readers. */
  decorative?: boolean;
}

export default function LoadingBird({
  size = 56,
  color,
  label = t('shared.loadingBird.loading'),
  style,
  speed = 1,
  delay = 0,
  decorative = false,
  frame,
}: LoadingBirdProps) {
  const still = useReduceMotion();
  const beat = useRef(new Animated.Value(0)).current;

  // The wingbeat runs on the native thread: no re-render per frame, however many birds there are.
  useEffect(() => {
    beat.setValue(0);
    if (still || frame !== undefined) return;
    const run = Animated.sequence([
      Animated.delay(delay),
      Animated.loop(
        Animated.timing(beat, {
          toValue: 1,
          duration: BirdSprite.BEAT_MS / speed,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ),
    ]);
    run.start();
    return () => run.stop();
  }, [beat, still, speed, delay, frame]);

  // One uniform scale on both axes, so the bird is never squished.
  const frameW = size * BirdSprite.ART_SCALE;
  const frameH = frameW * BirdSprite.FRAME_ASPECT;
  const translateX =
    frame === undefined
      ? beat.interpolate({
          inputRange: BirdSprite.KEYS,
          outputRange: BirdSprite.FRAME_MS.flatMap((_, f) => [
            -f * frameW,
            -f * frameW,
          ]),
          extrapolate: 'clamp',
        })
      : -frame * frameW;

  return (
    <View
      accessible={!decorative}
      accessibilityRole={decorative ? undefined : 'progressbar'}
      accessibilityLabel={decorative ? undefined : label}
      importantForAccessibility={decorative ? 'no-hide-descendants' : 'auto'}
      style={[styles.container, { width: size, height: size }, style]}
    >
      {/* Fixed clipping window onto the sheet: never moves, never scales. */}
      <View
        pointerEvents='none'
        style={[
          styles.viewport,
          {
            width: frameW,
            height: frameH,
            top: (size - frameH) / 2,
            left: (size - frameW) / 2,
          },
        ]}
      >
        <Animated.View
          style={{
            width: frameW * BirdSprite.FRAME_COUNT,
            height: frameH,
            transform: [{ translateX }],
          }}
        >
          <Image
            source={BirdSprite.SPRITE}
            resizeMode='stretch'
            tintColor={color}
            style={styles.sheet}
          />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewport: {
    position: 'absolute',
    overflow: 'hidden',
  },
  sheet: { width: '100%', height: '100%' },
});
