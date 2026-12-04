import React from 'react';
import { Image, type ImageStyle, type StyleProp } from 'react-native';

import { darkColors } from '../../theme/palette';
import { useTheme } from '../../theme/useTheme';

const LIGHT = require('../../../../assets/logo-header.png');
const DARK = require('../../../../assets/logo-header-dark.png');

/** The app icon's artwork; on the dark page its navy is lifted to slate so it still shows. */
export function TernLogo({ style }: { style?: StyleProp<ImageStyle> }) {
  const { colors } = useTheme();
  return (
    <Image
      source={colors === darkColors ? DARK : LIGHT}
      style={style}
      resizeMode='contain'
      accessibilityLabel='Tern'
    />
  );
}
