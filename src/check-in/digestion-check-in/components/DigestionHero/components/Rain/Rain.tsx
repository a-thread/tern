import React from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { GLIDE_MS, useEased } from '@shared/hooks/useEased';
import { useLingering } from '../../hooks/useLingering';
import type { LayerProps } from '../../models/skyLayer';
import { Drop } from './components/Drop/Drop';

const DROPS = [118, 138, 160, 182, 200];

export function Rain({ rating, unit, still }: LayerProps) {
  const on = rating !== null && rating <= 2;
  const opacity = useEased(on ? 1 : 0, still);
  const raining = useLingering(on, GLIDE_MS);
  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity }]}>
        {DROPS.map((x, i) => (
          <Drop
            key={x}
            x={x}
            delay={i * 170}
            unit={unit}
            falling={raining && !still}
          />
        ))}
      </Animated.View>
    </View>
  );
}
