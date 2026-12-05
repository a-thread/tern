import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { font, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { t } from '@shared/i18n/i18n';
import { listText } from '@shared/i18n/listText';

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
      ? t('food.searchStatus.couldntReachTheFood')
      : t('food.searchStatus.couldntLoad', {
          sources: listText(failedLabels, 'or'),
        });
  return (
    <View style={s.note}>
      <Text style={s.text}>{text}</Text>
      <Pressable onPress={onRetry} hitSlop={8} accessibilityRole='button'>
        <Text style={s.retry}>{t('food.searchStatus.tryAgain')}</Text>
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
