import React, { useState } from 'react';

import { useAuth } from '../../domain/auth/AuthContext';
import { AuthBanner } from '../components/AuthBanner/AuthBanner';
import { AuthLayout } from '../components/AuthLayout/AuthLayout';
import { FormField } from '../components/FormField/FormField';
import { LinkButton } from '@shared/components/LinkButton/LinkButton';
import { LinkColumn } from '../components/LinkColumn/LinkColumn';
import { SubmitButton } from '../components/SubmitButton/SubmitButton';
import { useSubmit } from '../hooks/useSubmit';
import { isValidEmail, isValidPassword } from '../../domain/auth/validation';
import { t } from '@shared/i18n/i18n';

export default function LoginScreen({
  email,
  onEmailChange,
  infoMessage,
  onForgotPassword,
  onCreateAccount,
}: {
  email: string;
  onEmailChange: (email: string) => void;
  infoMessage?: string;
  onForgotPassword: () => void;
  onCreateAccount: () => void;
}) {
  const auth = useAuth()!;
  const [password, setPassword] = useState('');
  const { busy, error, run } = useSubmit(
    t('auth.login.incorrectEmailOrPassword'),
  );

  const canSubmit = isValidEmail(email) && isValidPassword(password);
  // On success the session changes and AuthGate swaps this screen out.
  const submit = () => {
    if (canSubmit) run(() => auth.signIn(email.trim(), password));
  };

  return (
    <AuthLayout
      showMark
      title='Tern'
      subtitle={t('auth.login.progressAnswersToYour')}
      onBack={auth.closeSignIn}
      backLabel={t('shared.action.back')}
    >
      <AuthBanner variant='error' message={error || null} />
      <AuthBanner variant='info' message={infoMessage ?? null} />

      <FormField
        label={t('auth.login.emailAddress')}
        kind='email'
        autoComplete='email'
        value={email}
        onChangeText={onEmailChange}
        invalid={!isValidEmail(email)}
        errorMessage={t('auth.login.enterAValidEmail')}
      />
      <FormField
        label={t('auth.login.password')}
        kind='password'
        autoComplete='current-password'
        value={password}
        onChangeText={setPassword}
        onSubmitEditing={submit}
      />

      <SubmitButton
        label={t('auth.login.signIn')}
        busyLabel={t('auth.login.signingIn')}
        busy={busy}
        disabled={!canSubmit}
        onPress={submit}
      />

      <LinkColumn>
        <LinkButton
          label={t('auth.login.forgotPassword')}
          onPress={onForgotPassword}
        />
        <LinkButton
          label={t('auth.login.createAnAccount')}
          onPress={onCreateAccount}
        />
      </LinkColumn>
    </AuthLayout>
  );
}
