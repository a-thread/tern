import React from 'react';

import LoadingScreen from '@shared/components/LoadingScreen/LoadingScreen';
import { BackendProvider } from '@/BackendContext';
import type { DataRepository } from '@/domain/settings/data.repository';
import { usePhoneBackend } from './hooks/usePhoneBackend';
import { type LapsedAccount } from './models/lapsedAccount';

export function PhoneBackend({
  lapsed,
  signedOut,
  account,
  children,
}: {
  lapsed?: LapsedAccount;
  /** Nobody is signed in, so a synced account's log may be cleared off the phone. */
  signedOut?: boolean;
  /** Signed in, with the log not in the account: erasing still has to reach it. */
  account?: DataRepository;
  children: React.ReactNode;
}) {
  const { backend, lapsedFor } = usePhoneBackend({
    lapsed,
    signedOut,
    signedIn: account,
  });
  if (!backend) return <LoadingScreen />;
  return (
    <BackendProvider key={`phone-${lapsedFor ?? ''}`} backend={backend}>
      {children}
    </BackendProvider>
  );
}
