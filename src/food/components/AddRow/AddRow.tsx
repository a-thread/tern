import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Icon } from '@shared/components/ui';

/** The coral "add" line at the foot of a group on the Food tab. */
export function AddRow({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  return (
    <Pressable
      style={s.row}
      android_ripple={{ color: colors.coralTint }}
      onPress={onPress}
      accessibilityRole='button'
    >
      <Icon name='plus' size={15} color={colors.coral} />
      <Text style={s.label}>{label}</Text>
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 13,
      paddingVertical: 11,
    },
    label: { ...typography.rowTitle, color: colors.coral },
  }),
);
