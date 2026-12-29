import React, { useState } from 'react';

import { useAuth } from '../../domain/auth/AuthContext';
import { BannerVariant, AuthBanner } from '../components/AuthBanner/AuthBanner';
import { AuthLayout } from '../components/AuthLayout/AuthLayout';
import { FieldKind, FormField } from '../components/FormField/FormField';
import { SubmitButton } from '../components/SubmitButton/SubmitButton';
import { useSubmit } from '../hooks/useSubmit';
import {
  isValidPassword,
  passwordsMatch,
  AccountLimits,
} from '../../domain/auth/validation';
import { t } from '@shared/i18n/i18n';

/** Shown when a password-reset link brings someone back into the app. */
export default function ResetPasswordScreen() {
  const auth = useAuth()!;
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const { busy, error, run } = useSubmit(
    t('auth.resetPassword.unableToUpdatePassword'),
  );

  const canSubmit =
    isValidPassword(password) && passwordsMatch(password, confirm);
  // On success the recovery flag clears and AuthGate lets them into the app.
  const submit = () => {
    if (canSubmit) run(() => auth.updatePassword(password));
  };

  return (
    <AuthLayout
      title={t('auth.resetPassword.setNewPassword')}
      subtitle={t('auth.resetPassword.chooseANewPassword')}
    >
      <AuthBanner variant={BannerVariant.Error} message={error || null} />

      <FormField
        label={t('auth.resetPassword.newPassword')}
        kind={FieldKind.Password}
        autoComplete='new-password'
        value={password}
        onChangeText={setPassword}
        invalid={!isValidPassword(password)}
        errorMessage={t('auth.resetPassword.passwordMustBeAt', {
          minPasswordLength: AccountLimits.MIN_PASSWORD_LENGTH,
        })}
      />
      <FormField
        label={t('auth.resetPassword.confirmPassword')}
        kind={FieldKind.Password}
        autoComplete='new-password'
        value={confirm}
        onChangeText={setConfirm}
        invalid={!passwordsMatch(password, confirm)}
        errorMessage={t('auth.resetPassword.passwordsDoNotMatch')}
        onSubmitEditing={submit}
      />

      <SubmitButton
        label={t('auth.resetPassword.updatePassword')}
        busyLabel={t('auth.resetPassword.updating')}
        busy={busy}
        disabled={!canSubmit}
        onPress={submit}
      />
    </AuthLayout>
  );
}
