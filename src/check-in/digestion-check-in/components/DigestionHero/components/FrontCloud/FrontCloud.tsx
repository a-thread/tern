import React from 'react';
import { Animated, StyleSheet } from 'react-native';

import { weatherColors } from '@shared/theme';
import { useEased } from '@shared/hooks/useEased';
import type { LayerProps } from '../../models/skyLayer';
import { Cloud } from '../Cloud/Cloud';
import { Drift } from '../Drift/Drift';

/** The main cloud: it darkens toward the storm and leaves the sky when it's sunny. */
export function FrontCloud({ rating, unit, still }: LayerProps) {
  const gone = rating === 5;
  let offset = 0;
  if (gone) offset = -190;
  else if (rating === 4) offset = -10;
  const x = useEased(offset * unit, still);
  const y = useEased((rating === 4 ? 6 : 0) * unit, still);
  const opacity = useEased(gone ? 0 : 1, still);
  // Darker clouds fade in over the white one, so the change never shows the sky through it.
  const rain = useEased(rating !== null && rating <= 2 ? 1 : 0, still);
  const storm = useEased(rating === 1 ? 1 : 0, still);
  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        { opacity, transform: [{ translateX: x }, { translateY: y }] },
      ]}
    >
      <Drift ms={5000} reach={7} unit={unit} still={still}>
        {[
          { color: weatherColors.whiteCloud, shown: 1 },
          { color: weatherColors.rainCloud, shown: rain },
          { color: weatherColors.stormCloud, shown: storm },
        ].map(({ color, shown }) => (
          <Animated.View
            key={color}
            style={[StyleSheet.absoluteFill, { opacity: shown }]}
          >
            <Cloud x={112} y={76} scale={1.6} color={color} />
          </Animated.View>
        ))}
      </Drift>
    </Animated.View>
  );
}
