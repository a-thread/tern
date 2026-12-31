import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { darkColors } from '@shared/theme/palette';
import { themedStyles, useTheme } from '@shared/theme/useTheme';

class LandingSheets {
  static readonly LIGHT = require('../../../../assets/tern-landing.png');
  // The navy cap lifted to slate, so it still shows on the dark page.
  static readonly DARK = require('../../../../assets/tern-landing-dark.png');
}

class LandingSprite {
  static readonly FRAMES = 16;
  static readonly CELL = { w: 124, h: 148 };
  /** The last frame: standing, wings folded. */
  static readonly REST_FRAME = 15;
  static readonly FEET_Y = 130 / 148;
  /** The share of the cell above the standing bird that is only there for raised wings. */
  static readonly HEADROOM = 48 / 148;
}

export default function RestingTern({ width = 120 }: { width?: number }) {
  const s = useStyles();
  const { colors } = useTheme();
  const height = (width * LandingSprite.CELL.h) / LandingSprite.CELL.w;
  const crop = height * LandingSprite.HEADROOM;
  const feet = height * LandingSprite.FEET_Y - crop;
  return (
    <View
      style={{ width, height: feet + 2 }}
      accessibilityElementsHidden
      importantForAccessibility='no-hide-descendants'
    >
      <View style={[s.frame, { width, height: height - crop }]}>
        <Image
          source={colors === darkColors ? LandingSheets.DARK : LandingSheets.LIGHT}
          resizeMode='stretch'
          fadeDuration={0}
          style={{
            position: 'absolute',
            top: -crop,
            left: -LandingSprite.REST_FRAME * width,
            width: width * LandingSprite.FRAMES,
            height,
          }}
        />
      </View>
      <View style={[s.ground, { top: feet }]} />
    </View>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    frame: { position: 'absolute', top: 0, left: 0, overflow: 'hidden' },
    ground: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: 2,
      borderRadius: 1,
      backgroundColor: colors.border,
    },
  }),
);
