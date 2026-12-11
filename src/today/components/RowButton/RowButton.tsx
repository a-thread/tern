import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { font, radius } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';

/** A small trailing button on a Today row, so only it (not a stray tap on the row) records something.
 * Props, not a Context: the tracker hook that builds the row decides what it says and does. */
export function RowButton({
  label,
  accessibilityLabel,
  onPress,
}: {
  label: string;
  accessibilityLabel: string;
  onPress: () => void;
}) {
  const s = useStyles();
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      style={s.btn}
      accessibilityRole='button'
      accessibilityLabel={accessibilityLabel}
    >
      <Text style={s.text}>{label}</Text>
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    text: { fontFamily: font.semibold, fontSize: 12, color: colors.coral },
    btn: {
      backgroundColor: colors.coralTint,
      borderRadius: radius.md,
      paddingHorizontal: 10,
      paddingVertical: 5,
    },
  }),
);
