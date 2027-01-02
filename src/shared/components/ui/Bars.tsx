import React from 'react';
import { Animated, View } from 'react-native';
import { useTheme } from '../../theme/useTheme';
import { useGlideWidth } from '../../hooks/useGlideWidth';

export function ProgressBar({
  value,
  color,
  track,
  height = 6,
}: {
  value: number;
  color: string;
  track?: string;
  height?: number;
}) {
  const { colors } = useTheme();
  const width = useGlideWidth(Math.min(Math.max(value, 0), 1));
  return (
    <View
      style={{
        height,
        borderRadius: height / 2,
        backgroundColor: track ?? colors.progressTrack,
        overflow: 'hidden',
      }}
    >
      <Animated.View
        style={{
          width,
          height: '100%',
          backgroundColor: color,
          borderRadius: height / 2,
        }}
      />
    </View>
  );
}
