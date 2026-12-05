import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { font, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Card } from '@shared/components/ui';
import { useAuth } from '@/domain/auth/AuthContext';
import { TernaryRules } from '@/domain/ternary/models/ternary';
import { rememberJoin } from '@/navigation/pendingJoin';
import { useTernaryNavigation } from '@/navigation/useAppNavigation';
import { TernaryButton } from '@/journey/ternary/components/TernaryButton/TernaryButton';
import { t } from '@shared/i18n/i18n';

/**
 * Joining without Tern Plus: what it needs, and the way to it. The code is kept, so once
 * they're in, Join opens again with it filled in.
 */
export function NeedsPlus({ code }: { code: string }) {
  const { typography } = useTheme();
  const s = useStyles();
  const auth = useAuth();
  const navigation = useTernaryNavigation();
  const hasCode = code.length === TernaryRules.INVITE_LENGTH;

  // Back to wherever they were before the ternary opened.
  const leave = () => navigation.getParent()?.goBack();

  const getPlus = () => {
    if (!auth) return;
    if (hasCode) rememberJoin(code);
    // Signed in with Plus ended: the paywall. Otherwise a new account, paywall first.
    if (auth.session) auth.openSignIn();
    else auth.openSignIn({ toSignUp: true });
  };

  return (
    <View>
      <Card style={s.card}>
        <Text style={typography.heading}>
          {t('journey.needsPlus.ternariesComeWithTern')}
        </Text>
        <Text style={s.para}>
          {hasCode
            ? t('journey.needsPlus.friendsFlyTogetherThrough')
            : t('journey.needsPlus.friendsFlyTogetherThrough2')}
        </Text>
        {hasCode ? (
          <Text
            style={s.code}
            accessibilityLabel={t('journey.needsPlus.inviteCode', {
              split: code.split('').join(' '),
            })}
          >
            {code}
          </Text>
        ) : null}
      </Card>
      {auth ? (
        <TernaryButton
          label={
            auth.session
              ? t('journey.needsPlus.renewTernPlus')
              : t('journey.needsPlus.getTernPlus')
          }
          onPress={getPlus}
        />
      ) : null}
      <TernaryButton
        label={t('shared.action.notNow')}
        outline
        onPress={leave}
      />
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    card: { marginTop: space.md },
    para: { ...typography.meta, lineHeight: 19, marginTop: space.xs },
    code: {
      fontFamily: font.bold,
      fontSize: 24,
      letterSpacing: 6,
      color: colors.ink,
      textAlign: 'center',
      marginTop: space.md,
    },
  }),
);
