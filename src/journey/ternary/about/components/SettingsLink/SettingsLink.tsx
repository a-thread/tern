import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { font } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { useTernary } from '@/domain/ternary/TernaryContext';
import { useTernaryNavigation } from '@/navigation/useAppNavigation';
import { t } from '@shared/i18n/i18n';

/**
 * Words inside a sentence that open Ternary settings, where the thing they name is turned
 * on. Only someone in a ternary has those settings, so for anyone else it's plain words.
 */
export function SettingsLink({ children }: { children: string }) {
  const s = useStyles();
  const { ternary } = useTernary();
  const navigation = useTernaryNavigation();
  if (!ternary) return <>{children}</>;
  return (
    <Text
      style={s.link}
      onPress={() => navigation.navigate('TernarySettings')}
      accessibilityRole='link'
      accessibilityHint={t('journey.settingsLink.opensTernarySettings')}
      suppressHighlighting
    >
      {children}
    </Text>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    // As a Row's `subLink`: the app's link colour, a little heavier than the words around it.
    link: { fontFamily: font.semibold, color: colors.water },
  }),
);
