import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { useAnnounce } from '@shared/hooks/useAnnounce';

export default function AddedBanner({
  message,
  dark = false,
}: {
  message: string;
  /** For the scanner's dark background. */
  dark?: boolean;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  useAnnounce(message);
  return (
    <View
      style={[s.banner, dark ? s.dark : s.light]}
      accessibilityLiveRegion='polite'
    >
      <Text style={[s.check, { color: dark ? colors.coral : colors.kelp }]}>
        ✓
      </Text>
      <Text
        style={[s.text, dark && { color: colors.onScanner }]}
        numberOfLines={2}
      >
        {message}
      </Text>
    </View>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    banner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.sm,
      borderRadius: radius.md,
      paddingHorizontal: space.md,
      paddingVertical: 9,
    },
    light: {
      backgroundColor: colors.kelpTint,
      marginHorizontal: space.lg,
      marginBottom: space.sm,
    },
    dark: {
      backgroundColor: colors.scannerField,
      alignSelf: 'stretch',
      marginTop: space.md,
    },
    check: { fontFamily: font.bold, fontSize: 13 },
    text: {
      flex: 1,
      fontFamily: font.medium,
      fontSize: 12.5,
      color: colors.ink,
    },
  }),
);
