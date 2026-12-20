import React from 'react';
import { Animated, StyleSheet } from 'react-native';
import Svg, { Line } from 'react-native-svg';

import { weatherColors } from '@shared/theme';
import { useLoop } from '@/check-in/digestion-check-in/components/DigestionHero/hooks/useLoop';
import { SkyGrid } from '@/check-in/digestion-check-in/components/DigestionHero/models/skyLayer';

export function Drop({
  x,
  delay,
  unit,
  falling,
}: {
  x: number;
  delay: number;
  unit: number;
  falling: boolean;
}) {
  const fall = useLoop(800, falling, { delay });
  const move = (from: number, to: number) =>
    fall.interpolate({ inputRange: [0, 1], outputRange: [from, to] });
  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        {
          opacity: falling
            ? fall.interpolate({
                inputRange: [0, 0.25, 1],
                outputRange: [0, 1, 0],
              })
            : 1,
          transform: [
            { translateX: falling ? move(0, -8 * unit) : 0 },
            { translateY: falling ? move(-6 * unit, 30 * unit) : 0 },
          ],
        },
      ]}
    >
      <Svg width='100%' height='100%' viewBox={SkyGrid.VIEW}>
        <Line
          x1={x}
          y1={104}
          x2={x - 4}
          y2={115}
          stroke={weatherColors.rain}
          strokeWidth={3}
          strokeLinecap='round'
        />
      </Svg>
    </Animated.View>
  );
}
