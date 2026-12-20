import React from 'react';
import { Animated, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { weatherColors } from '@shared/theme';
import { useEased } from '@shared/hooks/useEased';
import { useLoop } from '../../hooks/useLoop';
import { SkyGrid, type LayerProps } from '../../models/skyLayer';

export function Bolt({ rating, still }: LayerProps) {
  const on = rating === 1;
  const opacity = useEased(on ? 1 : 0, still);
  // Two soft flashes every few seconds: far below the rate that troubles light-sensitive eyes.
  const flicker = useLoop(3200, on && !still);
  const flash = flicker.interpolate({
    inputRange: [0, 0.04, 0.08, 0.11, 0.14, 1],
    outputRange: [0.75, 1, 0.75, 1, 0.75, 0.75],
  });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity }]}>
      <Animated.View
        style={[StyleSheet.absoluteFill, { opacity: still ? 1 : flash }]}
      >
        <Svg width='100%' height='100%' viewBox={SkyGrid.VIEW}>
          <Path
            d='M156 90L138 118h13l-9 26 30-35h-15l11-19z'
            fill={weatherColors.bolt}
          />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}
