import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Constants from 'expo-constants';

import { font, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { useAuth } from '../../domain/auth/AuthContext';
import { LegalLinks } from '@shared/components/LegalLinks/LegalLinks';
import { t } from '@shared/i18n/i18n';

/** A release build's version comes from its tag (app.config.ts). */
export function AccountSection() {
  const s = useStyles();
  const auth = useAuth();
  const name = t('settings.accountSection.tern', {
    version: Constants.expoConfig?.version ?? '',
  }).trim();
  return (
    <>
      {auth?.session ? (
        <View style={s.signOut}>
          <Pressable
            onPress={() => auth.signOut()}
            hitSlop={8}
            accessibilityRole='button'
          >
            <Text style={s.signOutText}>
              {t('settings.accountSection.signOut')}
            </Text>
          </Pressable>
        </View>
      ) : null}
      <LegalLinks />
      <Text style={s.version}>{name}</Text>
    </>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    signOut: { alignItems: 'center', gap: space.md, paddingVertical: space.lg },
    signOutText: {
      fontFamily: font.semibold,
      fontSize: 14,
      color: colors.ink2,
    },
    version: {
      fontFamily: font.body,
      fontSize: 11.5,
      color: colors.ink3,
      textAlign: 'center',
      marginTop: space.md,
    },
  }),
);
