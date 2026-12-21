import React from 'react';

import LoadingScreen from '@shared/components/LoadingScreen/LoadingScreen';
import { BackendProvider } from '@/BackendContext';
import { usePhoneBackend } from '../../hooks/usePhoneBackend';
import { type LapsedAccount } from '../../models/lapsedAccount';

/** The phone's own log; for a lapsed account, with its log copied down first. */
export function PhoneBackend({
  lapsed,
  signedOut,
  children,
}: {
  lapsed?: LapsedAccount;
  /** Nobody is signed in, so a synced account's log may be cleared off the phone. */
  signedOut?: boolean;
  children: React.ReactNode;
}) {
  const { backend, lapsedFor } = usePhoneBackend({ lapsed, signedOut });
  if (!backend) return <LoadingScreen />;
  return (
    <BackendProvider key={`phone-${lapsedFor ?? ''}`} backend={backend}>
      {children}
    </BackendProvider>
  );
}
