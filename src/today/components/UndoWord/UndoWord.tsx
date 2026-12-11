import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { font } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { t } from '@shared/i18n/i18n';

/** "Undo" at the end of a done row whose tap is the undo. */
export function UndoWord() {
  const s = useStyles();
  return <Text style={s.text}>{t('shared.action.undo')}</Text>;
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    text: { fontFamily: font.semibold, fontSize: 12, color: colors.coral },
  }),
);
