import React from 'react';

import LoadingScreen from '@shared/components/LoadingScreen/LoadingScreen';
import { BackendProvider } from '@/BackendContext';
import { usePhoneBackend } from '../../hooks/usePhoneBackend';
import { type LapsedAccount } from '../../models/lapsedAccount';

/** The phone's own log; for a lapsed account, with its log copied down first. */
export function PhoneBackend({
  lapsed,
  children,
}: {
  lapsed?: LapsedAccount;
  children: React.ReactNode;
}) {
  const { backend, lapsedFor } = usePhoneBackend(lapsed);
  if (!backend) return <LoadingScreen />;
  return (
    <BackendProvider key={`phone-${lapsedFor ?? ''}`} backend={backend}>
      {children}
    </BackendProvider>
  );
}
