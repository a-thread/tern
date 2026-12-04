import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { font, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';

/** A centred line of help text for an empty list. */
export function ListNote({ children }: { children: React.ReactNode }) {
  const s = useStyles();
  return <Text style={s.note}>{children}</Text>;
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    note: {
      fontFamily: font.body,
      fontSize: 13,
      color: colors.ink2,
      textAlign: 'center',
      lineHeight: 19,
      paddingVertical: space.lg,
      paddingHorizontal: space.md,
    },
  }),
);
