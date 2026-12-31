import { useEffect, useState } from 'react';

import { openLocalDb } from '@shared/backend/localDb.expo';
import { getLocalMeta, LocalMetaKey } from '@shared/backend/localMeta';
import { stopSyncing } from '@shared/backend/sync/syncEngine';
import { useToast } from '@shared/state/ToastContext';
import { t } from '@shared/i18n/i18n';
import {
  type Backend,
  createBlankMemoryBackend,
  createLocalBackend,
} from '@/BackendContext';
import { copyToPhone, lapsedData } from '@/accountMoves';
import { type LapsedAccount } from '../models/lapsedAccount';
import type { DataRepository } from '@/domain/settings/data.repository';

/** Opened once and kept across sign-ins; `lapsed` copies the account's log down first. */
export function usePhoneBackend({
  lapsed,
  signedOut = false,
  signedIn,
}: {
  lapsed?: LapsedAccount;
  signedOut?: boolean;
  signedIn?: DataRepository;
}) {
  const toast = useToast();
  const [backend, setBackend] = useState<Backend | null>(null);
  const lapsedFor = lapsed?.userId;
  const account = lapsed?.account;
  const notice = lapsed?.notice;
  const failedNotice = lapsed?.failedNotice;
  const always = lapsed?.always ?? false;

  useEffect(() => {
    let live = true;
    // Switching between the phone's own log and a lapsed account's: show neither until ready.
    setBackend(null);
    const open = async (): Promise<Backend> => {
      const db = await openLocalDb();
      const local = createLocalBackend(db);
      // Signed out of a synced account: a fully sent log is removed from the phone. One with
      // unsent changes is kept, for that account to send when it signs back in.
      if (signedOut && (await getLocalMeta(db, LocalMetaKey.SYNC_USER))) {
        const [{ waiting }] = await db.all<{ waiting: number }>(
          'SELECT COUNT(*) AS waiting FROM sync_outbox',
        );
        if (waiting === 0) {
          await stopSyncing(db);
          await local.data!.deleteAll();
        }
      }
      if (signedIn) {
        return { ...local, data: lapsedData(local.data!, signedIn) };
      }
      if (lapsedFor && account) {
        try {
          const copied = await copyToPhone(account, local.data!, db, lapsedFor);
          if (copied || always) {
            toast.show(notice ?? t('app.authGate.ternPlusHasEnded'));
          }
        } catch (e) {
          // Carry on with what the phone has; the copy is tried again next time.
          console.warn("Could not copy the account's log onto the phone", e);
          toast.show(failedNotice ?? t('app.authGate.ternPlusHasEnded2'));
        }
      }
      return lapsedFor && account
        ? {
            ...local,
            data: lapsedData(local.data!, account),
            // Not when the copy failed: what's here may be someone else's.
            ownedByAccount:
              (await getLocalMeta(db, LocalMetaKey.COPIED_FROM_ACCOUNT)) ===
              lapsedFor,
          }
        : // There is no account here: erasing the phone's log also forgets one it synced with.
          {
            ...local,
            data: { ...local.data!, deleteAll: local.data!.deleteAccount },
          };
    };
    open().then(
      (next) => live && setBackend(next),
      (error) => {
        if (!live) return;
        // Rare (a full or damaged disk). Say so rather than lose what they log without a word.
        console.warn('Could not open the local database', error);
        toast.show(t('app.authGate.couldntOpenTernsStorage'));
        setBackend(createBlankMemoryBackend());
      },
    );
    return () => {
      live = false;
    };
  }, [
    toast,
    lapsedFor,
    account,
    notice,
    failedNotice,
    always,
    signedOut,
    signedIn,
  ]);

  return { backend, lapsedFor };
}
