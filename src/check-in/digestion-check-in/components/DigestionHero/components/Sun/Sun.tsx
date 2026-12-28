import React from 'react';
import { Animated, StyleSheet } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';

import { weatherColors } from '@shared/theme';
import { GLIDE_MS, useEased } from '@shared/hooks/useEased';
import { useLingering } from '../../hooks/useLingering';
import { useLoop } from '../../hooks/useLoop';
import type { LayerProps } from '../../models/skyLayer';

class SunShape {
  static readonly SUN_BOX = 110;
  static readonly RAYS = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);
}

/** Up for the two best ratings. */
export function Sun({ rating, unit, still }: LayerProps) {
  const up = rating !== null && rating >= 4;
  // Behind the clouds at 4 it sits off to the right; at 5 it has the middle.
  const x = useEased(rating === 4 ? 36 * unit : 0, still);
  const raised = rating === 4 ? -4 : 0;
  const y = useEased((up ? raised : 90) * unit, still);
  const opacity = useEased(up ? 1 : 0, still);
  const spinning = useLingering(up, GLIDE_MS);
  const spin = useLoop(24000, spinning && !still);
  const box = {
    position: 'absolute' as const,
    left: (150 - SunShape.SUN_BOX / 2) * unit,
    top: (62 - SunShape.SUN_BOX / 2) * unit,
    width: SunShape.SUN_BOX * unit,
    height: SunShape.SUN_BOX * unit,
  };
  const mid = SunShape.SUN_BOX / 2;
  const view = `0 0 ${SunShape.SUN_BOX} ${SunShape.SUN_BOX}`;
  return (
    <Animated.View
      style={[
        box,
        { opacity, transform: [{ translateX: x }, { translateY: y }] },
      ]}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            transform: [
              {
                rotate: spin.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '360deg'],
                }),
              },
            ],
          },
        ]}
      >
        <Svg width='100%' height='100%' viewBox={view}>
          {SunShape.RAYS.map((a) => (
            <Line
              key={a}
              x1={mid + 39 * Math.cos(a)}
              y1={mid + 39 * Math.sin(a)}
              x2={mid + 50 * Math.cos(a)}
              y2={mid + 50 * Math.sin(a)}
              stroke={weatherColors.sun}
              strokeWidth={5}
              strokeLinecap='round'
            />
          ))}
        </Svg>
      </Animated.View>
      <Svg width='100%' height='100%' viewBox={view}>
        <Circle cx={mid} cy={mid} r={30} fill={weatherColors.sun} />
      </Svg>
    </Animated.View>
  );
}
