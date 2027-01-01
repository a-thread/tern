import React from 'react';
import { Animated, Image, StyleSheet, View } from 'react-native';

import { darkColors } from '../../theme/palette';
import { useTheme } from '../../theme/useTheme';
import { BirdSheet } from '../../models/birdSheet';
import { Wingbeat } from '../../models/wingbeat';

class Sheet {
  // bird-sprite.png: 16 frames, each 256 x 551 px, laid out horizontally (4096 x 551).
  // The beak is anchored at the same pixel in every cell, so the bird stays put.
  static readonly SOURCE = require('../../../../assets/bird-sprite.png');
  // The navy cap lifted to slate, so it still shows on the dark page.
  static readonly DARK = require('../../../../assets/bird-sprite-dark.png');
  // The same frames filled in, cheek and feather lines too. A plain shape, so half the size.
  static readonly BACKING = require('../../../../assets/bird-sprite-backing.png');
  // The face alone, so it stays white when the other holes take the page colour.
  static readonly FACE = require('../../../../assets/bird-sprite-face.png');
  static readonly FACE_COLOR = '#FFFFFF';
}

interface BirdArtProps {
  /** Width of the bird in points. The footprint is a square this size; the wings sweep past it vertically. */
  size: number;
  /** Flat colour for the silhouette. Leave out to keep the sprite's own orange. */
  color?: string;
  /** Fills the art's holes with this, so nothing behind shows through. */
  backing?: string;
  /** Keeps the navy cap in dark mode, for a bird over a painted sky rather than the page. */
  navyCap?: boolean;
  /** The frame showing (0–15), driven by an animation that cuts between whole numbers. */
  frame: Animated.AnimatedInterpolation<number>;
}

/** The flying tern, one frame of its sprite sheet at a time. Says nothing to a screen reader. */
export default function BirdArt({
  size,
  color,
  backing,
  navyCap,
  frame,
}: BirdArtProps) {
  const { colors } = useTheme();
  // One uniform scale on both axes, so the bird is never squished.
  const frameW = size * BirdSheet.ART_SCALE;
  const frameH = frameW * BirdSheet.FRAME_ASPECT;
  return (
    <View
      style={{ width: size, height: size }}
      importantForAccessibility='no-hide-descendants'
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
            width: frameW * Wingbeat.FRAME_COUNT,
            height: frameH,
            transform: [{ translateX: Animated.multiply(frame, -frameW) }],
          }}
        >
          {backing ? (
            <>
              <Image
                source={Sheet.BACKING}
                resizeMode='stretch'
                resizeMethod='none'
                fadeDuration={0}
                tintColor={backing}
                style={[StyleSheet.absoluteFill, styles.sheet]}
              />
              <Image
                source={Sheet.FACE}
                resizeMode='stretch'
                resizeMethod='none'
                fadeDuration={0}
                tintColor={Sheet.FACE_COLOR}
                style={[StyleSheet.absoluteFill, styles.sheet]}
              />
            </>
          ) : null}
          <Image
            source={colors === darkColors && !navyCap ? Sheet.DARK : Sheet.SOURCE}
            resizeMode='stretch'
            resizeMethod='none'
            // Android fades a new image in, which blinks the bird on every remount.
            fadeDuration={0}
            tintColor={color}
            style={styles.sheet}
          />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  viewport: {
    position: 'absolute',
    overflow: 'hidden',
  },
  sheet: { width: '100%', height: '100%' },
});
