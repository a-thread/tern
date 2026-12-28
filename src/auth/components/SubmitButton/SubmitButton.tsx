import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';

/** Coral primary action; disabled until the form is valid, and shows `busyLabel` while working. */
export function SubmitButton({
  label,
  busyLabel,
  busy,
  disabled,
  onPress,
}: {
  label: string;
  busyLabel: string;
  busy: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  const off = disabled || busy;
  return (
    <Pressable
      style={[s.button, off && { opacity: 0.5 }]}
      onPress={onPress}
      disabled={off}
      accessibilityRole='button'
      accessibilityState={{ disabled: off, busy }}
    >
      {busy ? (
        <View style={s.busyRow}>
          <ActivityIndicator color={colors.onAction} size='small' />
          <Text style={s.buttonText}>{busyLabel}</Text>
        </View>
      ) : (
        <Text style={s.buttonText}>{label}</Text>
      )}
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
      marginTop: space.sm,
    },
    busyRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    buttonText: {
      fontFamily: font.bold,
      fontSize: 14.5,
      color: colors.onAction,
    },
  }),
);
