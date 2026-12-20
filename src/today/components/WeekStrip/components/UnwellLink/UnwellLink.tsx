import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { font, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { t } from '@shared/i18n/i18n';
import { useUnwellDay } from '../../../../hooks/useUnwellDay';

/** Asking, never assuming: only a tap on this marks a day. */
export function UnwellLink() {
  const s = useStyles();
  const { isToday } = useViewedDay();
  const unwell = useUnwellDay();
  if (unwell.isUnwell || !unwell.canEdit) return null;

  return (
    <Pressable
      onPress={unwell.mark}
      hitSlop={8}
      style={s.link}
      accessibilityRole='button'
    >
      <Text style={s.text}>
        {isToday
          ? t('today.unwellLink.unwellToday')
          : t('today.unwellLink.markThisDay')}
      </Text>
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    link: { alignSelf: 'center', marginTop: space.sm },
    text: {
      fontFamily: font.semibold,
      fontSize: 12,
      color: colors.ink3,
      textAlign: 'center',
    },
  }),
);
