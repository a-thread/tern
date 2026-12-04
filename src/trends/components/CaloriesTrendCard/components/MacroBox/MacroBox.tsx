import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { font } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';

/** One macro's average, as a tinted tile. */
export function MacroBox({
  value,
  label,
  bg,
  color,
}: {
  value: string;
  label: string;
  bg: string;
  color: string;
}) {
  const s = useStyles();
  return (
    <View style={[s.box, { backgroundColor: bg }]}>
      <Text style={[s.value, { color }]}>{value}</Text>
      <Text style={s.label}>{label}</Text>
    </View>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    box: { flex: 1, borderRadius: 9, padding: 8, alignItems: 'center' },
    value: { fontFamily: font.bold, fontSize: 13.5 },
    label: typography.small,
  }),
);
