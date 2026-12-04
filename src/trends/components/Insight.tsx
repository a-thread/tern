import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';

/** A short note under a chart, with an optional icon. */
export function Insight({
  children,
  bg,
  icon,
}: {
  children: string;
  bg?: string;
  icon?: React.ReactNode;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  return (
    <View style={[s.insight, { backgroundColor: bg ?? colors.auroraTint }]}>
      {icon ? <View style={s.icon}>{icon}</View> : null}
      <Text style={s.text}>{children}</Text>
    </View>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    insight: {
      flexDirection: 'row',
      gap: 10,
      padding: 12,
      borderRadius: radius.md,
      marginTop: space.md,
    },
    icon: {
      width: 25,
      height: 25,
      borderRadius: 7,
      backgroundColor: colors.card,
      alignItems: 'center',
      justifyContent: 'center',
    },
    text: {
      flex: 1,
      fontFamily: font.body,
      fontSize: 12,
      lineHeight: 18,
      color: colors.ink,
    },
  }),
);
