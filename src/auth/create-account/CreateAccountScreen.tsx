import React, { useState } from 'react';

import { useAuth } from '../../domain/auth/AuthContext';
import { BannerVariant, AuthBanner } from '../components/AuthBanner/AuthBanner';
import { AuthLayout } from '../components/AuthLayout/AuthLayout';
import { FieldKind, FormField } from '../components/FormField/FormField';
import { LinkButton } from '@shared/components/LinkButton/LinkButton';
import { LinkColumn } from '../components/LinkColumn/LinkColumn';
import { SubmitButton } from '../components/SubmitButton/SubmitButton';
import { useSubmit } from '../hooks/useSubmit';
import {
  isValidEmail,
  isValidName,
  isValidPassword,
  passwordsMatch,
  AccountLimits,
} from '../../domain/auth/validation';
import {
  cleanInviteCode,
  TernaryRules,
} from '../../domain/ternary/models/ternary';
import {
  keptJoin,
  rememberJoin,
} from '../../domain/ternary/pendingJoin.repository';
import { t } from '@shared/i18n/i18n';

export default function CreateAccountScreen({
  email,
  onEmailChange,
  onCreated,
  onBack,
}: {
  email: string;
  onEmailChange: (email: string) => void;
  onCreated: () => void;
  onBack: () => void;
}) {
  const auth = useAuth()!;
  const [firstName, setFirstName] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  // A friend's invite: kept through signing in, so Join opens with it once they're in.
  // Arriving from a join link, its code is already filled in.
  const [invite, setInvite] = useState(() => keptJoin() ?? '');
  const [showInvite, setShowInvite] = useState(() => Boolean(invite));
  const inviteCode = cleanInviteCode(invite);
  const inviteOk =
    !invite.trim() || inviteCode.length === TernaryRules.INVITE_LENGTH;
  const { busy, error, run } = useSubmit(
    t('auth.createAccount.unableToCreateAccount'),
  );

  const canSubmit =
    isValidName(firstName) &&
    isValidEmail(email) &&
    isValidPassword(password) &&
    passwordsMatch(password, confirm) &&
    inviteOk;

  const submit = async () => {
    if (!canSubmit) return;
    const ok = await run(() =>
      auth.signUp(email.trim(), password, firstName.trim()),
    );
    if (ok && inviteCode) rememberJoin(inviteCode);
    // With email confirmation on there's no session yet, so send them back to
    // sign in. (With it off they're already signed in and this unmounts.)
    if (ok) onCreated();
  };

  return (
    <AuthLayout
      title={t('auth.createAccount.letsGetStarted')}
      subtitle={t('auth.createAccount.yourAccountKeepsYour')}
      onBack={onBack}
      backLabel={t('auth.createAccount.signIn')}
    >
      <AuthBanner variant={BannerVariant.Error} message={error || null} />

      <FormField
        label={t('auth.createAccount.firstName')}
        kind={FieldKind.Name}
        autoComplete='given-name'
        value={firstName}
        onChangeText={setFirstName}
        invalid={!isValidName(firstName)}
        errorMessage={t('auth.createAccount.enterYourFirstName')}
      />
      <FormField
        label={t('auth.createAccount.emailAddress')}
        kind={FieldKind.Email}
        autoComplete='email'
        value={email}
        onChangeText={onEmailChange}
        invalid={!isValidEmail(email)}
        errorMessage={t('auth.createAccount.enterAValidEmail')}
      />
      <FormField
        label={t('auth.createAccount.password')}
        kind={FieldKind.Password}
        autoComplete='new-password'
        value={password}
        onChangeText={setPassword}
        invalid={!isValidPassword(password)}
        errorMessage={t('auth.createAccount.passwordMustBeAt', {
          minPasswordLength: AccountLimits.MIN_PASSWORD_LENGTH,
        })}
      />
      <FormField
        label={t('auth.createAccount.confirmPassword')}
        kind={FieldKind.Password}
        autoComplete='new-password'
        value={confirm}
        onChangeText={setConfirm}
        invalid={!passwordsMatch(password, confirm)}
        errorMessage={t('auth.createAccount.passwordsDoNotMatch')}
        onSubmitEditing={submit}
      />

      {showInvite ? (
        <FormField
          label={t('auth.createAccount.inviteCodeOptional')}
          kind={FieldKind.Code}
          autoComplete='off'
          value={invite}
          onChangeText={setInvite}
          invalid={!inviteOk}
          errorMessage={t('auth.createAccount.inviteCodesAreLetters', {
            inviteLength: TernaryRules.INVITE_LENGTH,
          })}
          onSubmitEditing={submit}
        />
      ) : (
        <LinkColumn>
          <LinkButton
            label={t('auth.createAccount.haveAnInviteCode')}
            onPress={() => setShowInvite(true)}
          />
        </LinkColumn>
      )}

      <SubmitButton
        label={t('auth.createAccount.createAccount')}
        busyLabel={t('auth.createAccount.creatingAccount')}
        busy={busy}
        disabled={!canSubmit}
        onPress={submit}
      />

      <LinkColumn>
        <LinkButton
          label={t('auth.createAccount.backToSignIn')}
          onPress={onBack}
        />
      </LinkColumn>
    </AuthLayout>
  );
}
