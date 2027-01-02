import React from 'react';
import { Animated, StyleSheet } from 'react-native';

import { themedStyles } from '@shared/theme/useTheme';
import { useGlideWidth } from '@shared/hooks/useGlideWidth';

/** The eaten part of the calorie bar, `fill` from 0 to 1. */
export function CalorieFill({ fill }: { fill: number }) {
  const s = useStyles();
  const width = useGlideWidth(fill);
  return <Animated.View testID='calorie-fill' style={[s.fill, { width }]} />;
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    fill: {
      position: 'absolute',
      left: 0,
      top: 0,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.aurora,
    },
  }),
);
