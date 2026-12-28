import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { font } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { t } from '@shared/i18n/i18n';

/** Stands in for a card's figures when its history couldn't be read. */
export function TrendLoadFailed({ onRetry }: { onRetry: () => void }) {
  const s = useStyles();
  return (
    <Pressable
      style={s.row}
      onPress={onRetry}
      hitSlop={12}
      accessibilityRole='button'
    >
      <Text style={s.message}>{t('trends.loadFailed.couldntLoad')}</Text>
      <Text style={s.retry}>{t('trends.loadFailed.tryAgain')}</Text>
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    row: { flexDirection: 'row', justifyContent: 'space-between' },
    message: typography.small,
    retry: {
      ...typography.small,
      fontFamily: font.semibold,
      color: colors.coral,
    },
  }),
);
