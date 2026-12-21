import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { font, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { LinkButton } from '@shared/components/LinkButton/LinkButton';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { t } from '@shared/i18n/i18n';

/** Under a thin free search: the other ways to add it, and Plus. */
export function OnlineSearchNote() {
  const s = useStyles();
  const navigation = useRootNavigation();
  return (
    <View style={s.note}>
      <Text style={s.text}>{t('food.onlineSearchNote.scanOrAdd')}</Text>
      <LinkButton
        label={t('food.onlineSearchNote.seeTernPlus')}
        onPress={() => navigation.navigate('Plus')}
      />
    </View>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    note: { paddingHorizontal: space.sm, paddingTop: space.md, gap: space.xs },
    text: {
      fontFamily: font.body,
      fontSize: 12,
      lineHeight: 17,
      color: colors.ink2,
    },
  }),
);
