import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { font, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';

/** `nested` (default) indents under a reminder's toggle. */
export function SettingsSubRow({
  label,
  nested = true,
  children,
}: {
  label: string;
  nested?: boolean;
  children: React.ReactNode;
}) {
  const s = useStyles();
  return (
    <View style={[s.row, nested ? s.rowNested : s.rowTop]}>
      <Text style={nested ? s.label : s.labelTop}>{label}</Text>
      {children}
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 13 },
    rowNested: { paddingLeft: 26, paddingVertical: space.sm },
    rowTop: { paddingVertical: 10 },
    label: { flex: 1, fontFamily: font.body, fontSize: 13, color: colors.ink2 },
    labelTop: { ...typography.rowTitle, flex: 1 },
  }),
);
