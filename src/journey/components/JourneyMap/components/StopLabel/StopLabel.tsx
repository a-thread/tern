import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { themedStyles } from '@shared/theme/useTheme';
import { FadeIn } from '@shared/components/FadeIn/FadeIn';
import { MapLayout } from '../../models/mapLayout';

/** A tapped stop's name; it fades in again for each new stop. */
export function StopLabel({
  text,
  left,
  top,
  stop,
}: {
  text: string;
  left: number;
  top: number;
  stop: number;
}) {
  const s = useStyles();
  return (
    <View pointerEvents='none' style={[s.label, { left, top }]}>
      <FadeIn key={stop}>
        <Text style={s.text} numberOfLines={1}>
          {text}
        </Text>
      </FadeIn>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    label: {
      position: 'absolute',
      width: MapLayout.LABEL_W,
      alignItems: 'center',
    },
    text: {
      ...typography.label,
      color: colors.onDark,
      backgroundColor: colors.chipOnDark,
      borderRadius: 10,
      overflow: 'hidden',
      paddingHorizontal: 9,
      paddingVertical: 3,
    },
  }),
);
