import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../../theme/useTheme';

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
  return (
    <View
      style={{
        height,
        borderRadius: height / 2,
        backgroundColor: track ?? colors.progressTrack,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          width: `${Math.min(Math.max(value, 0), 1) * 100}%`,
          height: '100%',
          backgroundColor: color,
          borderRadius: height / 2,
        }}
      />
    </View>
  );
}
