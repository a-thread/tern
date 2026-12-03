import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, font, space } from '@shared/theme';

/** A lesser action under the page's button, as text, like "Not now" on the paywall. */
export function QuietLink({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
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

const s = StyleSheet.create({
  link: { alignSelf: 'center', paddingVertical: space.sm },
  label: { fontFamily: font.medium, fontSize: 14, color: colors.ink2 },
});
