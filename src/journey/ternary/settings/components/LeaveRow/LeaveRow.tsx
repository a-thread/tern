import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Icon } from '@shared/components/ui';
import { t } from '@shared/i18n/i18n';

/** Leaving the ternary, set apart in red since it can't be undone. */
export function LeaveRow({
  name,
  alone,
  onPress,
}: {
  name: string;
  /** You're its only member, so leaving deletes it. */
  alone: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  return (
    <Pressable
      style={({ pressed }) => [s.row, pressed && s.pressed]}
      onPress={onPress}
      accessibilityRole='button'
      accessibilityHint={
        alone ? t('journey.leaveRow.deletesTheTernarySince') : undefined
      }
    >
      <Icon name='exit-run' size={20} color={colors.danger} />
      <View style={s.words}>
        <Text style={s.title}>
          {alone
            ? t('journey.leaveRow.leaveAndDelete', { name })
            : t('journey.leaveRow.leave', { name })}
        </Text>
        <Text style={s.sub}>
          {alone
            ? t('journey.leaveRow.youreTheOnlyOne')
            : t('journey.leaveRow.youKeepEveryWaypoint')}
        </Text>
      </View>
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      marginTop: space.lg,
      paddingHorizontal: space.md,
      paddingVertical: space.md,
      backgroundColor: colors.card,
      borderWidth: 1.5,
      borderColor: colors.danger,
      borderRadius: radius.lg,
    },
    pressed: { opacity: 0.7 },
    words: { flex: 1, gap: 2 },
    title: { ...typography.rowTitle, color: colors.danger },
    sub: { ...typography.caption, lineHeight: 16 },
  }),
);
