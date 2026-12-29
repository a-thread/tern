import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';

/** A lesser action under the page's button, as text, like "Not now" on the paywall. */
export function QuietLink({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  const s = useStyles();
  return (
    <Pressable
      style={s.link}
      onPress={onPress}
      hitSlop={8}
      accessibilityRole='button'
    >
      <Text style={s.label}>{label}</Text>
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    link: { alignSelf: 'center', paddingVertical: space.sm },
    label: { ...typography.rowTitle, color: colors.ink2 },
  }),
);
