import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Icon, type IconName } from '@shared/components/ui';

/** A quiet row under a meal's foods: save, copy, skip, or mark the plan eaten. */
export function QuietRow({
  icon,
  text,
  accessibilityLabel,
  onPress,
}: {
  icon: IconName;
  text: string;
  accessibilityLabel?: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  return (
    <Pressable
      style={s.row}
      android_ripple={{ color: colors.doveTint }}
      onPress={onPress}
      accessibilityRole='button'
      accessibilityLabel={accessibilityLabel}
    >
      <Icon name={icon} size={15} color={colors.ink2} />
      <Text style={s.text}>{text}</Text>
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
    text: { ...typography.rowTitle, color: colors.ink2 },
  }),
);
