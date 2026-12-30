import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { font, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { t } from '@shared/i18n/i18n';

export function LogSomethingLink({ onPress }: { onPress: () => void }) {
  const s = useStyles();
  return (
    <Pressable
      onPress={onPress}
      // No top: it would cover "Unwell instead?" just above, and take its taps.
      hitSlop={{ bottom: 8, left: 8, right: 8 }}
      style={s.anyway}
      accessibilityRole='button'
    >
      <Text style={s.anywayText}>{t('today.restDayLists.logSomething')}</Text>
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    anyway: { alignSelf: 'center', paddingVertical: space.md },
    anywayText: {
      fontFamily: font.semibold,
      fontSize: 13,
      color: colors.coral,
    },
  }),
);
