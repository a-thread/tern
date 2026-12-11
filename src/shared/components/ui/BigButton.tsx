import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { font, radius } from '../../theme';
import { themedStyles } from '../../theme/useTheme';

/** The full-width coral button for a screen's main action: Save, Log, Add. Dimmed while it can't be used. */
export function BigButton({
  label,
  onPress,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const s = useStyles();
  return (
    <Pressable
      style={[s.button, disabled && s.off]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole='button'
      accessibilityState={{ disabled }}
    >
      <Text style={s.text}>{label}</Text>
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    button: {
      backgroundColor: colors.coralFill,
      borderRadius: radius.lg - 1,
      paddingVertical: 13,
      alignItems: 'center',
    },
    off: { opacity: 0.45 },
    text: { fontFamily: font.bold, fontSize: 14.5, color: colors.onAction },
  }),
);
