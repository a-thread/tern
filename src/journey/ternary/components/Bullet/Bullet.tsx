import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Icon } from '@shared/components/ui';
import type { IconName } from '@shared/components/ui/Icon';

/**
 * The dot has its own column so wrapped lines align under the words.
 * A `sub` line is indented, with a dash.
 */
export function Bullet({
  children,
  first,
  sub,
  icon,
  iconColor,
}: {
  /** Text, which may hold a link (a nested pressable `Text`). */
  children: React.ReactNode;
  first?: boolean;
  sub?: boolean;
  /** An icon in place of the dot, saying what kind of list it is (seen, never seen). */
  icon?: IconName;
  iconColor?: string;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  return (
    <View style={[s.row, !first && s.gap, sub && s.sub]}>
      {icon ? (
        <View style={s.icon}>
          <Icon name={icon} size={16} color={iconColor ?? colors.ink2} />
        </View>
      ) : (
        <Text style={s.dot} importantForAccessibility='no'>
          {sub ? '–' : '•'}
        </Text>
      )}
      <Text style={s.text}>{children}</Text>
    </View>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    row: { flexDirection: 'row', gap: space.sm },
    gap: { marginTop: space.xs },
    sub: { marginLeft: space.lg },
    dot: { ...typography.meta, lineHeight: 19 },
    // Centred on the first line of text, whose line height is 19.
    icon: { height: 19, justifyContent: 'center' },
    text: { ...typography.meta, lineHeight: 19, flex: 1 },
  }),
);
