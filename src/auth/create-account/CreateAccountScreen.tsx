import React, { useState } from 'react';

import { useAuth } from '../../domain/auth/AuthContext';
import { AuthBanner } from '../components/AuthBanner';
import { AuthLayout } from '../components/AuthLayout';
import { FormField } from '../components/FormField';
import { LinkButton } from '../components/LinkButton';
import { LinkColumn } from '../components/LinkColumn';
import { SubmitButton } from '../components/SubmitButton';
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
import { keptJoin, rememberJoin } from '../../navigation/pendingJoin';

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
    'Unable to create account. Please try again.',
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
      title="Let's get started"
      subtitle='Your account keeps your data synced and backed up.'
      onBack={onBack}
      backLabel='Sign in'
    >
      <AuthBanner variant='error' message={error || null} />

      <FormField
        label='First name'
        kind='name'
        autoComplete='given-name'
        value={firstName}
        onChangeText={setFirstName}
        invalid={!isValidName(firstName)}
        errorMessage='Enter your first name'
      />
      <FormField
        label='Email address'
        kind='email'
        autoComplete='email'
        value={email}
        onChangeText={onEmailChange}
        invalid={!isValidEmail(email)}
        errorMessage='Enter a valid email address'
      />
      <FormField
        label='Password'
        kind='password'
        autoComplete='new-password'
        value={password}
        onChangeText={setPassword}
        invalid={!isValidPassword(password)}
        errorMessage={`Password must be at least ${AccountLimits.MIN_PASSWORD_LENGTH} characters`}
      />
      <FormField
        label='Confirm password'
        kind='password'
        autoComplete='new-password'
        value={confirm}
        onChangeText={setConfirm}
        invalid={!passwordsMatch(password, confirm)}
        errorMessage='Passwords do not match'
        onSubmitEditing={submit}
      />

      {showInvite ? (
        <FormField
          label='Invite code (optional)'
          kind='code'
          autoComplete='off'
          value={invite}
          onChangeText={setInvite}
          invalid={!inviteOk}
          errorMessage={`Invite codes are ${TernaryRules.INVITE_LENGTH} letters and numbers`}
          onSubmitEditing={submit}
        />
      ) : (
        <LinkColumn>
          <LinkButton
            label='Have an invite code from a friend?'
            onPress={() => setShowInvite(true)}
          />
        </LinkColumn>
      )}

      <SubmitButton
        label='Create account'
        busyLabel='Creating account…'
        busy={busy}
        disabled={!canSubmit}
        onPress={submit}
      />

      <LinkColumn>
        <LinkButton label='Back to sign in' onPress={onBack} />
      </LinkColumn>
    </AuthLayout>
  );
}
