import React, { useState } from 'react';

import { useAuth } from '../../domain/auth/AuthContext';
import { AuthBanner } from '../components/AuthBanner';
import { AuthLayout } from '../components/AuthLayout';
import { FormField } from '../components/FormField';
import { LinkButton } from '../components/LinkButton';
import { LinkColumn } from '../components/LinkColumn';
import { SubmitButton } from '../components/SubmitButton';
import { useSubmit } from '../hooks/useSubmit';
import { isValidEmail } from '../../domain/auth/validation';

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
    'Unable to send reset email. Please try again.',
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
      title='Forgot your password?'
      subtitle="Enter the email address associated with your account and we'll send you instructions for resetting your password."
      onBack={onBack}
      backLabel='Sign in'
    >
      <AuthBanner variant='error' message={error || null} />
      <AuthBanner
        variant='info'
        message={sent ? 'Check your email for a password reset link.' : null}
      />

      <FormField
        label='Email address'
        kind='email'
        autoComplete='email'
        value={email}
        onChangeText={onEmailChange}
        invalid={!isValidEmail(email)}
        errorMessage='Enter a valid email address'
        onSubmitEditing={submit}
      />

      <SubmitButton
        label='Send reset link'
        busyLabel='Sending…'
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
