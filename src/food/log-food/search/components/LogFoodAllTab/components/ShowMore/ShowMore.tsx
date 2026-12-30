import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { font } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { t } from '@shared/i18n/i18n';

export function ShowMore({
  busy,
  onPress,
}: {
  busy: boolean;
  onPress: () => void;
}) {
  const s = useStyles();
  return (
    <Pressable
      onPress={onPress}
      disabled={busy}
      style={[s.button, busy && s.busy]}
      accessibilityRole='button'
      accessibilityState={{ disabled: busy, busy }}
    >
      <Text style={s.text}>{t('food.logFoodAllTab.showMore')}</Text>
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    button: { alignItems: 'center', paddingVertical: 11 },
    busy: { opacity: 0.4 },
    text: { fontFamily: font.semibold, fontSize: 13.5, color: colors.coral },
  }),
);
