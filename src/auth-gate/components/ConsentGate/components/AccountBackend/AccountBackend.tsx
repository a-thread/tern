import React from 'react';

import LoadingScreen from '@shared/components/LoadingScreen/LoadingScreen';
import { t } from '@shared/i18n/i18n';
import { type Account, BackendProvider } from '@/BackendContext';
import { useAccountBackend } from './hooks/useAccountBackend';
import { AccountFallback } from '@/auth-gate/models/accountFallback';
import { PhoneBackend } from '@/auth-gate/components/PhoneBackend/PhoneBackend';

/** Shown when the server doesn't count Plus yet, so the log is kept on the phone for now. */
const NOT_SYNCED_NOTICE = t('app.authGate.yourAccountCantSync');

/** The account's log, on the phone and synced; the phone alone if the account can't be used. */
export function AccountBackend({
  userId,
  backend: account,
  moveIn,
  children,
}: {
  userId: string;
  backend: Account;
  moveIn: boolean;
  children: React.ReactNode;
}) {
  const { backend, fallback } = useAccountBackend({ userId, account, moveIn });

  if (fallback === AccountFallback.Refused) {
    return (
      <PhoneBackend
        lapsed={{ userId, account: account.data, notice: NOT_SYNCED_NOTICE }}
      >
        {children}
      </PhoneBackend>
    );
  }
  // The phone keeps its own log as it is, so the account's isn't mixed into it.
  if (fallback === AccountFallback.Unconfirmed) {
    return <PhoneBackend>{children}</PhoneBackend>;
  }
  if (!backend) return <LoadingScreen />;
  return (
    <BackendProvider key={`account-${userId}`} backend={backend}>
      {children}
    </BackendProvider>
  );
}
