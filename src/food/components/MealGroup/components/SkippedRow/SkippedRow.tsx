import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { themedStyles } from '@shared/theme/useTheme';
import { t } from '@shared/i18n/i18n';

/** A meal marked as "nothing"; it counts as logged. */
export function SkippedRow({
  text,
  onUndo,
}: {
  text: string;
  onUndo?: () => void;
}) {
  const s = useStyles();
  return (
    <View style={s.row}>
      <View style={{ flex: 1 }}>
        <Text style={s.name}>{text}</Text>
        <Text style={s.sub}>{t('food.food.countsAsLogged')}</Text>
      </View>
      {onUndo ? (
        <Pressable onPress={onUndo} hitSlop={8} accessibilityRole='button'>
          <Text style={s.undo}>{t('shared.action.undo')}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 13,
      paddingVertical: 11,
    },
    name: typography.rowTitle,
    sub: { ...typography.small, marginTop: 1 },
    undo: { ...typography.caption, color: colors.coral },
  }),
);
