import React, { useEffect, useMemo, useState } from 'react';

import LoadingScreen from '@shared/components/LoadingScreen/LoadingScreen';
import { RemountMemory } from '@shared/state/remountMemory';
import { isBackendConfigured } from '@shared/backend/supabase';
import {
  BackendProvider,
  createAccount,
  createMemoryBackend,
  createServerPlusGrant,
  createPurchaseRepositories,
} from './BackendContext';
import { AuthProvider, useAuth } from './domain/auth/AuthContext';
import {
  SubscriptionProvider,
  useSubscription,
} from './domain/subscription/SubscriptionContext';
import { isPlusLapsed } from './domain/subscription/models/subscription';
import { TipJarProvider } from './domain/tip-jar/TipJarContext';
import AuthFlow from './auth/AuthFlow';
import PaywallScreen from './auth/paywall/PaywallScreen';
import ResetPasswordScreen from './auth/reset-password/ResetPasswordScreen';
import { TrialReminderSync } from './auth-gate/components/TrialReminderSync/TrialReminderSync';
import { rememberNavigation } from './navigation/navigationMemory';
import { ConsentGate } from './auth-gate/components/ConsentGate/ConsentGate';
import { PhoneBackend } from './auth-gate/components/PhoneBackend/PhoneBackend';
import { SignInOver } from './auth-gate/components/SignInOver/SignInOver';

/**
 * Signed out: the phone. Signed in with Plus: the account's log, on the phone and synced (the
 * phone's own log moves in first). Plus ended: the phone, with the account's log copied down.
 * No Supabase keys: sample data.
 */
export default function AuthGate({ children }: { children: React.ReactNode }) {
  if (!isBackendConfigured) {
    return (
      <Plus userId={null}>
        <SampleBackend>{children}</SampleBackend>
      </Plus>
    );
  }

  return (
    <AuthProvider>
      <RequireSession>{children}</RequireSession>
    </AuthProvider>
  );
}

/** Above sign-in, since buying comes first. Asks the server too, so hand grants count. */
function Plus({
  userId,
  children,
}: {
  userId: string | null;
  children: React.ReactNode;
}) {
  const [repos] = useState(createPurchaseRepositories);
  const [serverGrant] = useState(createServerPlusGrant);
  return (
    <SubscriptionProvider
      repo={repos.subscription}
      userId={userId}
      serverGrant={userId ? serverGrant : undefined}
    >
      <TrialReminderSync />
      <TipJarProvider repo={repos.tipJar}>{children}</TipJarProvider>
    </SubscriptionProvider>
  );
}

function SampleBackend({ children }: { children: React.ReactNode }) {
  const [backend] = useState(createMemoryBackend);
  return <BackendProvider backend={backend}>{children}</BackendProvider>;
}

function RequireSession({ children }: { children: React.ReactNode }) {
  const auth = useAuth()!;
  const userId = auth.session?.user.id;
  // Signing in starts on Today, not back in Settings where it was opened.
  useEffect(() => {
    if (userId) rememberNavigation(undefined);
  }, [userId]);
  // Before the store is asked: a session still loading would look like signing out.
  if (auth.loading) return <LoadingScreen />;
  // During render, so it's settled before the screens below read it.
  RemountMemory.ownedBy(userId ?? null);
  return (
    <Plus userId={userId ?? null}>
      <ChooseBackend>{children}</ChooseBackend>
    </Plus>
  );
}

function ChooseBackend({ children }: { children: React.ReactNode }) {
  const auth = useAuth()!;
  const plus = useSubscription();
  const userId = auth.session?.user.id ?? null;
  const remote = useMemo(() => (userId ? createAccount() : null), [userId]);
  // The store has answered for this account (not still the phone, from before signing in).
  const settled = plus.checkedFor === userId;
  const lapsed = isPlusLapsed(userId, plus);

  // Renewed from the paywall in Settings: the sign-in screens are done with.
  const { signingIn, closeSignIn } = auth;
  useEffect(() => {
    if (userId && plus.active && signingIn) closeSignIn();
  }, [userId, plus.active, signingIn, closeSignIn]);

  if (!userId || !remote) {
    return (
      <SignInOver
        open={auth.signingIn}
        onClose={auth.closeSignIn}
        screens={<AuthFlow />}
      >
        <PhoneBackend signedOut>{children}</PhoneBackend>
      </SignInOver>
    );
  }
  // Arriving from a reset link: they're signed in, but must choose a new password first.
  if (auth.passwordRecoveryPending) return <ResetPasswordScreen />;
  if (!settled) return <LoadingScreen />;
  if (lapsed) {
    return (
      <SignInOver
        open={auth.signingIn}
        onClose={auth.closeSignIn}
        screens={<PaywallScreen onBack={auth.closeSignIn} />}
      >
        <PhoneBackend lapsed={{ userId, account: remote.data }}>
          {children}
        </PhoneBackend>
      </SignInOver>
    );
  }
  return (
    // A store that couldn't be reached gets the benefit of the doubt: nothing is moved.
    <ConsentGate
      key={userId}
      userId={userId}
      backend={remote}
      moveIn={plus.active}
    >
      {children}
    </ConsentGate>
  );
}
