import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { font } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';

export function LinkButton({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  const s = useStyles();
  return (
    <Pressable onPress={onPress} hitSlop={8} accessibilityRole='button'>
      <Text style={s.link}>{label}</Text>
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    link: { fontFamily: font.medium, fontSize: 13.5, color: colors.ink2 },
  }),
);
