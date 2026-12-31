import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { openLocalDb } from '@shared/backend/localDb.expo';
import {
  getLocalMeta,
  LocalMetaKey,
  setLocalMeta,
} from '@shared/backend/localMeta';
import { stopSyncing } from '@shared/backend/sync/syncEngine';
import { t } from '@shared/i18n/i18n';
import { type Account, createLocalBackend } from '@/BackendContext';
import { copyToPhone } from '@/accountMoves';
import {
  HealthConsent,
  type HealthConsentRecord,
  hasCurrentConsent,
  readRememberedConsent,
  rememberedConsent,
} from '@/domain/consent/models/healthConsent';
import { ConsentNotices } from '../models/consentNotices';
import { ConsentStatus } from '../models/consentStatus';
import { leaveWithdrawnSync } from '../utils/leaveWithdrawnSync';

export function useHealthConsent(userId: string, backend: Account) {
  const consent = backend.consent;
  const [status, setStatus] = useState(
    consent ? ConsentStatus.Checking : ConsentStatus.Given,
  );
  const [given, setGiven] = useState<HealthConsentRecord | null>(null);
  const [phoneNotice, setPhoneNotice] = useState<string>(
    ConsentNotices.DECLINED,
  );

  // Its own withdrawal removes the record partway through, which mustn't look like another's.
  const withdrawing = useRef(false);

  // Kept on the phone so a launch without a connection doesn't ask again.
  const remember = useCallback(
    async (record: HealthConsentRecord | null) => {
      try {
        const db = await openLocalDb();
        await setLocalMeta(
          db,
          LocalMetaKey.HEALTH_CONSENT,
          record ? rememberedConsent(userId, record) : null,
        );
      } catch (e) {
        console.warn('Could not note health data consent on the phone', e);
      }
    },
    [userId],
  );

  useEffect(() => {
    if (!consent) return;
    let live = true;
    const check = async (): Promise<HealthConsentRecord | null> => {
      try {
        const record = await consent.get();
        await remember(hasCurrentConsent(record) ? record : null);
        // None at all, unlike an out of date one, means it was withdrawn.
        if (!record) await leaveWithdrawnSync(userId);
        return record;
      } catch (e) {
        // Offline: go by what this phone last heard. Nothing known means asking.
        console.warn('Could not check health data consent', e);
        const db = await openLocalDb();
        return readRememberedConsent(
          await getLocalMeta(db, LocalMetaKey.HEALTH_CONSENT),
          userId,
        );
      }
    };
    check()
      .catch(() => null)
      .then((record) => {
        if (!live) return;
        const current = hasCurrentConsent(record);
        setGiven(current ? record : null);
        setStatus(current ? ConsentStatus.Given : ConsentStatus.Needed);
      });
    return () => {
      live = false;
    };
  }, [consent, remember, userId]);

  // The app can stay open for days, so a withdrawal elsewhere is looked for on each return.
  useEffect(() => {
    if (!consent || status !== ConsentStatus.Given) return;
    let live = true;
    const recheck = async () => {
      if ((await consent.get()) || withdrawing.current) return;
      await leaveWithdrawnSync(userId);
      await remember(null);
      if (!live) return;
      setGiven(null);
      setStatus(ConsentStatus.Needed);
    };
    const appState = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      recheck().catch((e) =>
        console.warn('Could not check health data consent', e),
      );
    });
    return () => {
      live = false;
      appState.remove();
    };
  }, [consent, remember, status, userId]);

  const agree = useCallback(async () => {
    const record = await consent!.give(HealthConsent.POLICY_VERSION);
    await remember(record);
    setGiven(record);
    setStatus(ConsentStatus.Given);
  }, [consent, remember]);

  const decline = useCallback(() => {
    setPhoneNotice(ConsentNotices.DECLINED);
    setStatus(ConsentStatus.Declined);
  }, []);

  const runWithdrawal = useCallback(async () => {
    const account = backend.data;
    // Both need the server, so they go before anything changes here: offline, syncing carries on.
    const copy = await account.exportAll();
    await consent!.withdraw();
    const db = await openLocalDb();
    // Stop sending, and make copyToPhone copy this account afresh. Another account's copy is
    // left for copyToPhone to clear, so logs never mix.
    await stopSyncing(db);
    if ((await getLocalMeta(db, LocalMetaKey.COPIED_FROM_ACCOUNT)) === userId) {
      await setLocalMeta(db, LocalMetaKey.COPIED_FROM_ACCOUNT, null);
    }
    // The phone gets its copy first, so a later step failing loses nothing.
    await copyToPhone(
      { exportAll: async () => copy },
      createLocalBackend(db).data!,
      db,
      userId,
    );
    // The account is about to be erased, so renewing has nothing to compare the copy with.
    await setLocalMeta(db, LocalMetaKey.COPY_BASE, null);
    await remember(null);
    try {
      await account.deleteAll();
      setPhoneNotice(t('app.authGate.consentWithdrawnYourLog'));
    } catch (e) {
      // Consent is gone, so stop syncing anyway; "Delete my data" there erases both.
      console.warn("Could not erase the account's log after withdrawing", e);
      setPhoneNotice(t('app.authGate.consentWithdrawnAndYour'));
    }
    setStatus(ConsentStatus.Declined);
  }, [backend, consent, remember, userId]);

  const withdraw = useCallback(async () => {
    withdrawing.current = true;
    try {
      await runWithdrawal();
    } finally {
      withdrawing.current = false;
    }
  }, [runWithdrawal]);

  const ask = useCallback(() => setStatus(ConsentStatus.Needed), []);

  return { status, given, phoneNotice, agree, decline, withdraw, ask };
}
