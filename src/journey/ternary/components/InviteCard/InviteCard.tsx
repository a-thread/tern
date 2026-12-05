import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { font, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { Card, GroupLabel } from '@shared/components/ui';
import { useTernary } from '@/domain/ternary/TernaryContext';
import { fishable } from '@/domain/ternary/models/ternary';
import { useInvite } from '../../hooks/useInvite';
import { ButtonTone, TernaryButton } from '../TernaryButton/TernaryButton';
import { t } from '@shared/i18n/i18n';

/** While nobody else has joined: your code, and a button to send it to friends. */
export function InviteCard() {
  const s = useStyles();
  const { ternary } = useTernary();
  const invite = useInvite();
  if (!ternary || fishable(ternary.members).length) return null;
  return (
    <>
      <GroupLabel>{t('journey.inviteCard.inviteYourFriends')}</GroupLabel>
      <Card>
        <Text style={s.lead}>
          {t('journey.inviteCard.itsJustYouIn', { name: ternary.name })}
        </Text>
        <Text
          style={s.code}
          accessibilityLabel={t('journey.inviteCard.inviteCode', {
            split: ternary.inviteCode.split('').join(' '),
          })}
          selectable
        >
          {ternary.inviteCode}
        </Text>
        <TernaryButton
          label={t('journey.inviteCard.shareInvite')}
          tone={ButtonTone.Aurora}
          onPress={invite}
        />
      </Card>
    </>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    lead: { ...typography.meta, lineHeight: 19 },
    code: {
      fontFamily: font.bold,
      fontSize: 26,
      letterSpacing: 6,
      color: colors.ink,
      textAlign: 'center',
      marginTop: space.md,
    },
  }),
);
