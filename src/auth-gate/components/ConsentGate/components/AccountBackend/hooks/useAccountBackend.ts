import { useEffect, useState } from 'react';

import { openLocalDb } from '@shared/backend/localDb.expo';
import { useToast } from '@shared/state/ToastContext';
import { t } from '@shared/i18n/i18n';
import {
  type Account,
  type Backend,
  createAccountSyncEngine,
  createLocalBackend,
  createSyncedBackend,
} from '@/BackendContext';
import { joinAccount, syncedData } from '@/accountMoves';
import { AccountFallback } from '@/auth-gate/models/accountFallback';

/**
 * Joins the phone to the account and syncs it: a backend once ready, or the reason the phone
 * has to be used instead. The server's Plus record is synced first, since it decides whether
 * writes are accepted.
 */
export function useAccountBackend({
  userId,
  account,
  moveIn,
}: {
  userId: string;
  account: Account;
  moveIn: boolean;
}) {
  const toast = useToast();
  const [backend, setBackend] = useState<Backend | null>(null);
  const [fallback, setFallback] = useState<AccountFallback | null>(null);

  useEffect(() => {
    let live = true;
    // An earlier try may have settled on the phone; `moveIn` changing gets a fresh answer.
    setFallback(null);
    // null when offline: benefit of the doubt, since nothing reaches it until it's back anyway.
    const plusSynced = async () => {
      try {
        return (await account.syncPlus?.()) ?? true;
      } catch (e) {
        console.warn('Could not bring the server up to date with Tern Plus', e);
        return null;
      }
    };
    const open = async (): Promise<Backend | AccountFallback> => {
      // The account would refuse every row: stay on the phone, and leave its log there.
      if ((await plusSynced()) === false) {
        console.warn("The server doesn't count Tern Plus yet; using the phone");
        return AccountFallback.Refused;
      }
      const db = await openLocalDb();
      const engine = createAccountSyncEngine(db, account);
      const phone = createLocalBackend(db).data!;
      const queued = await joinAccount(
        engine,
        phone,
        account.data,
        db,
        userId,
        moveIn,
      );
      if (queued === null) return AccountFallback.Unconfirmed;
      const synced = createSyncedBackend(
        db,
        account,
        engine,
        syncedData(phone, account.data, db, userId),
      );
      // The first time, wait for the account's log, so setup or empty days don't show first.
      const first = !(await engine.hasPulled());
      if (first || queued > 0) {
        try {
          await engine.sync();
          if (queued > 0) {
            toast.show(
              t('app.authGate.movedEntriesFromThis', { count: queued }),
            );
          }
        } catch (e) {
          // Kept on the phone and queued, so it's sent once the account can be reached.
          console.warn('Could not sync with the account', e);
          if (queued > 0) {
            toast.show(t('app.authGate.couldntMoveThisPhones'));
          }
        }
      }
      return synced;
    };
    open()
      .then((next) => {
        if (!live) return;
        if (typeof next === 'object') setBackend(next);
        else setFallback(next);
      })
      .catch((e) => {
        // Nothing on the phone was cleared, so it's tried again next time.
        console.warn("Could not set up the account's log on this phone", e);
        if (!live) return;
        toast.show(t('app.authGate.couldntMoveThisPhones'));
        setFallback(AccountFallback.Unconfirmed);
      });
    return () => {
      live = false;
    };
  }, [account, moveIn, toast, userId]);

  return { backend, fallback };
}
