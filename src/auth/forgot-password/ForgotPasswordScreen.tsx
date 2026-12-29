import React, { useState } from 'react';

import { useAuth } from '../../domain/auth/AuthContext';
import { BannerVariant, AuthBanner } from '../components/AuthBanner/AuthBanner';
import { AuthLayout } from '../components/AuthLayout/AuthLayout';
import { FieldKind, FormField } from '../components/FormField/FormField';
import { LinkButton } from '@shared/components/LinkButton/LinkButton';
import { LinkColumn } from '../components/LinkColumn/LinkColumn';
import { SubmitButton } from '../components/SubmitButton/SubmitButton';
import { useSubmit } from '../hooks/useSubmit';
import { isValidEmail } from '../../domain/auth/validation';
import { t } from '@shared/i18n/i18n';

export default function ForgotPasswordScreen({
  email,
  onEmailChange,
  onBack,
}: {
  email: string;
  onEmailChange: (email: string) => void;
  onBack: () => void;
}) {
  const auth = useAuth()!;
  const [sent, setSent] = useState(false);
  const { busy, error, run } = useSubmit(
    t('auth.forgotPassword.unableToSendReset'),
  );

  const canSubmit = isValidEmail(email);
  const submit = async () => {
    if (!canSubmit || busy) return;
    // Clear the last attempt's "sent", so a failed resend doesn't show both banners.
    setSent(false);
    if (await run(() => auth.sendPasswordReset(email.trim()))) setSent(true);
  };

  return (
    <AuthLayout
      title={t('auth.forgotPassword.forgotYourPassword')}
      subtitle={t('auth.forgotPassword.enterTheEmailAddress')}
      onBack={onBack}
      backLabel={t('auth.forgotPassword.signIn')}
    >
      <AuthBanner variant={BannerVariant.Error} message={error || null} />
      <AuthBanner
        variant={BannerVariant.Info}
        message={sent ? t('auth.forgotPassword.checkYourEmailFor') : null}
      />

      <FormField
        label={t('auth.forgotPassword.emailAddress')}
        kind={FieldKind.Email}
        autoComplete='email'
        value={email}
        onChangeText={onEmailChange}
        invalid={!isValidEmail(email)}
        errorMessage={t('auth.forgotPassword.enterAValidEmail')}
        onSubmitEditing={submit}
      />

      <SubmitButton
        label={t('auth.forgotPassword.sendResetLink')}
        busyLabel={t('auth.forgotPassword.sending')}
        busy={busy}
        disabled={!canSubmit}
        onPress={submit}
      />

      <LinkColumn>
        <LinkButton
          label={t('auth.forgotPassword.backToSignIn')}
          onPress={onBack}
        />
      </LinkColumn>
    </AuthLayout>
  );
}
