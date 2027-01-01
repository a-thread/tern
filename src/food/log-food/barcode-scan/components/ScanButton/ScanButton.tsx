import React from 'react';
import { Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';

export enum ScanButtonTone {
  Main = 'main',
  Other = 'other',
  Quiet = 'quiet',
}

export function ScanButton({
  label,
  onPress,
  tone,
  disabled = false,
  style,
}: {
  label: string;
  onPress: () => void;
  tone: ScanButtonTone;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const s = useStyles();
  return (
    <Pressable
      accessibilityRole='button'
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[s.button, s[tone], disabled && s.off, style]}
    >
      <Text style={[s.text, tone === ScanButtonTone.Main && s.mainText]}>
        {label}
      </Text>
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    button: {
      minHeight: 50,
      alignSelf: 'stretch',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: space.lg,
      borderRadius: radius.md,
    },
    main: { backgroundColor: colors.coralFill },
    other: { backgroundColor: colors.scannerField },
    quiet: { borderWidth: 1, borderColor: colors.scannerRule },
    off: { opacity: 0.4 },
    text: {
      fontFamily: font.semibold,
      fontSize: 14.5,
      color: colors.onScanner,
    },
    mainText: { color: colors.onAction },
  }),
);
