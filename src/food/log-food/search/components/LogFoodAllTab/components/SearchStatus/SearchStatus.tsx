import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { font, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';

/** Errors only; loading is the search bar's, so nothing here flickers. */
export function SearchStatus({
  failedLabels,
  failedAll,
  anyResults,
  onRetry,
}: {
  failedLabels: string[];
  failedAll: boolean;
  anyResults: boolean;
  onRetry: () => void;
}) {
  const s = useStyles();
  if (!failedLabels.length) return null;
  const text =
    failedAll && !anyResults
      ? "Couldn't reach the food databases. Check your connection, or create the food below."
      : `Couldn't load ${failedLabels.join(' or ')}.`;
  return (
    <View style={s.note}>
      <Text style={s.text}>{text}</Text>
      <Pressable onPress={onRetry} hitSlop={8} accessibilityRole='button'>
        <Text style={s.retry}>Try again</Text>
      </Pressable>
    </View>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    note: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: space.sm,
      paddingHorizontal: space.sm,
      paddingTop: space.md,
    },
    text: {
      flex: 1,
      fontFamily: font.body,
      fontSize: 12,
      lineHeight: 17,
      color: colors.ink2,
    },
    retry: { fontFamily: font.semibold, fontSize: 12.5, color: colors.coral },
  }),
);
