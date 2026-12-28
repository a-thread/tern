import React from 'react';

import LoadingScreen from '@shared/components/LoadingScreen/LoadingScreen';
import { type Account } from '@/BackendContext';
import HealthConsentScreen from '@/auth/health-consent/HealthConsentScreen';
import { HealthConsentProvider } from '@/domain/consent/HealthConsentContext';
import { useHealthConsent } from './hooks/useHealthConsent';
import { ConsentNotices } from '../../models/consentNotices';
import { ConsentStatus } from '../../models/consentStatus';
import { AccountBackend } from './components/AccountBackend/AccountBackend';
import { PhoneBackend } from '../PhoneBackend/PhoneBackend';

/**
 * Nothing reaches the server until the account has agreed to the current policy. A backend
 * without a consent record (the memory preview) has nothing to ask about.
 */
export function ConsentGate({
  userId,
  backend,
  moveIn,
  children,
}: {
  userId: string;
  backend: Account;
  moveIn: boolean;
  children: React.ReactNode;
}) {
  const { status, given, phoneNotice, agree, decline, withdraw, ask } =
    useHealthConsent(userId, backend);

  if (status === ConsentStatus.Checking) return <LoadingScreen />;
  if (status === ConsentStatus.Needed) {
    return <HealthConsentScreen onAgree={agree} onDecline={decline} />;
  }
  if (status === ConsentStatus.Declined) {
    return (
      <HealthConsentProvider given={null} withdraw={withdraw} ask={ask}>
        <PhoneBackend
          lapsed={{
            userId,
            account: backend.data,
            notice: phoneNotice,
            always: true,
            failedNotice: ConsentNotices.COPY_FAILED,
          }}
        >
          {children}
        </PhoneBackend>
      </HealthConsentProvider>
    );
  }
  const account = (
    <AccountBackend userId={userId} backend={backend} moveIn={moveIn}>
      {children}
    </AccountBackend>
  );
  return given ? (
    <HealthConsentProvider given={given} withdraw={withdraw} ask={ask}>
      {account}
    </HealthConsentProvider>
  ) : (
    account
  );
}
