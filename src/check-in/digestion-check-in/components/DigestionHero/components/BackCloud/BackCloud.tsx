import React from 'react';
import { Animated, StyleSheet } from 'react-native';

import { weatherColors } from '@shared/theme';
import { useEased } from '@shared/hooks/useEased';
import type { LayerProps } from '../../models/skyLayer';
import { Cloud } from '../Cloud/Cloud';
import { Drift } from '../Drift/Drift';

/** The second, grey cloud of an overcast sky. */
export function BackCloud({ rating, unit, still }: LayerProps) {
  const on = rating === 3;
  const y = useEased(on ? 0 : 80 * unit, still);
  const opacity = useEased(on ? 1 : 0, still);
  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        { opacity, transform: [{ translateY: y }] },
      ]}
    >
      <Drift ms={7000} reach={7} unit={unit} still={still}>
        <Cloud x={160} y={62} scale={1.1} color={weatherColors.greyCloud} />
      </Drift>
    </Animated.View>
  );
}
