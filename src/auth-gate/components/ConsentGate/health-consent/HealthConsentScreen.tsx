import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { BannerVariant, AuthBanner } from '@/auth/components/AuthBanner/AuthBanner';
import { AuthLayout } from '@/auth/components/AuthLayout/AuthLayout';
import { type Bullet, BulletList } from '@/auth/components/BulletList/BulletList';
import { LegalLinks } from '@shared/components/LegalLinks/LegalLinks';
import { SubmitButton } from '@/auth/components/SubmitButton/SubmitButton';
import { useSubmit } from '@/auth/hooks/useSubmit';
import { SecondaryButton } from './components/SecondaryButton/SecondaryButton';
import { t } from '@shared/i18n/i18n';

// Every kind of health data Tern stores must be named here, or the consent doesn't cover it.
const WHAT_IT_MEANS: Bullet[] = [
  {
    lead: t('auth.healthConsent.who'),
    text: t('auth.healthConsent.purlieusLlcTheMaine'),
  },
  {
    lead: t('auth.healthConsent.what'),
    text: t('auth.healthConsent.foodWeighInsWater'),
  },
  {
    lead: t('auth.healthConsent.where'),
    text: t('auth.healthConsent.ternsServerSupabaseEncrypted'),
  },
  {
    lead: t('auth.healthConsent.why'),
    text: t('auth.healthConsent.onlyToSyncYour'),
  },
  {
    lead: t('auth.healthConsent.changingYourMind'),
    text: t('auth.healthConsent.anyTimeInSettings'),
  },
];

/**
 * Asked before an account syncs anything: health data needs explicit consent (GDPR Art. 9).
 * Saying no keeps everything on the phone.
 */
export default function HealthConsentScreen({
  onAgree,
  onDecline,
}: {
  onAgree: () => Promise<void>;
  onDecline: () => void;
}) {
  const s = useStyles();
  const { busy, error, run } = useSubmit(
    t('auth.healthConsent.couldntReachTernsServer'),
  );

  return (
    <AuthLayout
      showMark
      title={t('auth.healthConsent.healthDataConsent')}
      subtitle={t('auth.healthConsent.ternPlusKeepsYour')}
    >
      <AuthBanner variant={BannerVariant.Error} message={error || null} />
      <BulletList items={WHAT_IT_MEANS} />
      <SubmitButton
        label={t('auth.healthConsent.agreeAndSync')}
        busyLabel={t('auth.healthConsent.saving')}
        busy={busy}
        disabled={false}
        onPress={() => run(onAgree)}
      />
      <SecondaryButton
        label={t('shared.action.notNow')}
        disabled={busy}
        onPress={onDecline}
      />
      <Text style={s.fine}>{t('auth.healthConsent.ifYouChooseNot')}</Text>
      <LegalLinks />
    </AuthLayout>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    fine: { ...typography.small, marginTop: space.md, lineHeight: 16 },
  }),
);
