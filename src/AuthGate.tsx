import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Modal, Platform, StyleSheet, View } from 'react-native';
import LoadingScreen from '@shared/components/LoadingScreen/LoadingScreen';

import { isBackendConfigured } from '@shared/backend/supabase';
import { openLocalDb } from '@shared/backend/localDb.expo';
import {
  getLocalMeta,
  LocalMetaKey,
  setLocalMeta,
} from '@shared/backend/localMeta';
import { useToast } from '@shared/state/ToastContext';
import { stopSyncing } from '@shared/backend/sync/syncEngine';
import {
  type Account,
  type Backend,
  BackendProvider,
  createAccount,
  createAccountSyncEngine,
  createBlankMemoryBackend,
  createLocalBackend,
  createMemoryBackend,
  createServerPlusGrant,
  createSubscriptionRepository,
  createSyncedBackend,
} from './BackendContext';
import { AuthProvider, useAuth } from './domain/auth/AuthContext';
import type { DataRepository } from './domain/settings/dataRepository';
import {
  SubscriptionProvider,
  useSubscription,
} from './domain/subscription/SubscriptionContext';
import { isPlusLapsed } from './domain/subscription/models/subscription';
import AuthFlow from './auth/AuthFlow';
import { SlideUpOverlay } from './auth/components/SlideUpOverlay/SlideUpOverlay';
import PaywallScreen from './auth/paywall/PaywallScreen';
import ResetPasswordScreen from './auth/reset-password/ResetPasswordScreen';
import HealthConsentScreen from './auth/health-consent/HealthConsentScreen';
import { HealthConsentProvider } from './domain/consent/HealthConsentContext';
import {
  HealthConsent,
  type HealthConsentRecord,
  hasCurrentConsent,
  readRememberedConsent,
  rememberedConsent,
} from './domain/consent/models/healthConsent';
import { rememberNavigation } from './navigation/navigationMemory';
import {
  copyToPhone,
  joinAccount,
  lapsedData,
  syncedData,
} from './accountMoves';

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
  const [repo] = useState(createSubscriptionRepository);
  const [serverGrant] = useState(createServerPlusGrant);
  return (
    <SubscriptionProvider
      repo={repo}
      userId={userId}
      serverGrant={userId ? serverGrant : undefined}
    >
      {children}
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

  if (auth.loading) return <LoadingScreen />;

  if (!userId || !remote) {
    return (
      <SignInOver
        open={auth.signingIn}
        onClose={auth.closeSignIn}
        screens={<AuthFlow />}
      >
        <PhoneBackend>{children}</PhoneBackend>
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

enum ConsentStatus {
  Checking = 'checking',
  Needed = 'needed',
  Given = 'given',
  /** Said no or withdrew, so the account's log is copied down and used on the phone. */
  Declined = 'declined',
}

const DECLINED_NOTICE =
  'Sync is off, so your log is kept on this phone. Turn it on any time in Settings › Account and data.';
const DECLINED_COPY_FAILED =
  "Sync is off, so Tern is saving to this phone. Your account's log couldn't be copied here yet; Tern will try again.";

/**
 * Nothing reaches the server until the account has agreed to the current policy. A backend
 * without a consent record (the memory preview) has nothing to ask about.
 */
function ConsentGate({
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
  const consent = backend.consent;
  const [status, setStatus] = useState(
    consent ? ConsentStatus.Checking : ConsentStatus.Given,
  );
  const [given, setGiven] = useState<HealthConsentRecord | null>(null);
  const [phoneNotice, setPhoneNotice] = useState(DECLINED_NOTICE);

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

  const agree = useCallback(async () => {
    const record = await consent!.give(HealthConsent.POLICY_VERSION);
    await remember(record);
    setGiven(record);
    setStatus(ConsentStatus.Given);
  }, [consent, remember]);

  const decline = useCallback(() => {
    setPhoneNotice(DECLINED_NOTICE);
    setStatus(ConsentStatus.Declined);
  }, []);

  const withdraw = useCallback(async () => {
    const account = backend.data;
    const db = await openLocalDb();
    // Stop sending, and make copyToPhone copy this account afresh. Another account's copy is
    // left for copyToPhone to clear, so logs never mix.
    await stopSyncing(db);
    if ((await getLocalMeta(db, LocalMetaKey.COPIED_FROM_ACCOUNT)) === userId) {
      await setLocalMeta(db, LocalMetaKey.COPIED_FROM_ACCOUNT, null);
    }
    // The phone gets its copy first, so a later step failing loses nothing.
    await copyToPhone(account, createLocalBackend(db).data!, db, userId);
    await consent!.withdraw();
    await remember(null);
    try {
      await account.deleteAll();
      setPhoneNotice(
        "Consent withdrawn. Your log is on this phone, and your account's copy is erased.",
      );
    } catch (e) {
      // Consent is gone, so stop syncing anyway; "Delete my data" there erases both.
      console.warn("Could not erase the account's log after withdrawing", e);
      setPhoneNotice(
        "Consent withdrawn and your log is on this phone, but your account's copy couldn't be erased yet. Use Delete my data to try again.",
      );
    }
    setStatus(ConsentStatus.Declined);
  }, [backend, consent, remember, userId]);

  const ask = useCallback(() => setStatus(ConsentStatus.Needed), []);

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
            failedNotice: DECLINED_COPY_FAILED,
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

/**
 * Over the app, not in place of it, so closing returns where you were. On iOS a root `Modal`
 * can't present over a native sheet (Settings, a ternary) and fails silently, so it's a
 * full-window overlay there instead; Android keeps the `Modal` for its back button.
 */
function SignInOver({
  open,
  onClose,
  screens,
  children,
}: {
  open: boolean;
  onClose: () => void;
  screens: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <View style={s.fill}>
      <View
        style={s.fill}
        importantForAccessibility={open ? 'no-hide-descendants' : 'auto'}
        accessibilityElementsHidden={open}
      >
        {children}
      </View>
      {Platform.OS === 'ios' ? (
        <SlideUpOverlay open={open}>{screens}</SlideUpOverlay>
      ) : (
        <Modal
          visible={open}
          animationType='slide'
          presentationStyle='fullScreen'
          // Edge to edge on Android, as the app is, so the screens' safe-area insets still fit.
          statusBarTranslucent
          navigationBarTranslucent
          onRequestClose={onClose}
        >
          {open ? screens : null}
        </Modal>
      )}
    </View>
  );
}

const s = StyleSheet.create({ fill: { flex: 1 } });

/** Shown when the server doesn't count Plus yet, so the log is kept on the phone for now. */
const NOT_SYNCED_NOTICE =
  "Your account can't sync yet, so Tern is saving to this phone for now. It moves into your account once Tern Plus is confirmed.";

enum Fallback {
  /** The server doesn't count Plus, so the account's log is copied down and used on the phone. */
  Refused = 'refused',
  /** Plus isn't confirmed and the phone has its own log, which stays as it is. */
  Unconfirmed = 'unconfirmed',
}

/** The server's Plus record is synced first, since it decides whether writes are accepted. */
function AccountBackend({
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
  const toast = useToast();
  const [backend, setBackend] = useState<Backend | null>(null);
  const [fallback, setFallback] = useState<Fallback | null>(null);

  useEffect(() => {
    let live = true;
    // null when offline: benefit of the doubt, since nothing reaches it until it's back anyway.
    const plusSynced = async () => {
      try {
        return (await account.syncPlus?.()) ?? true;
      } catch (e) {
        console.warn('Could not bring the server up to date with Tern Plus', e);
        return null;
      }
    };
    const open = async (): Promise<Backend | Fallback> => {
      // The account would refuse every row: stay on the phone, and leave its log there.
      if ((await plusSynced()) === false) {
        console.warn("The server doesn't count Tern Plus yet; using the phone");
        return Fallback.Refused;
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
      if (queued === null) return Fallback.Unconfirmed;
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
              `Moved ${queued} ${queued === 1 ? 'entry' : 'entries'} from this phone into your account.`,
            );
          }
        } catch (e) {
          // Kept on the phone and queued, so it's sent once the account can be reached.
          console.warn('Could not sync with the account', e);
          if (queued > 0) {
            toast.show(
              "Couldn't move this phone's data into your account yet. It's safe on the phone, and Tern will try again.",
            );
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
        toast.show(
          "Couldn't move this phone's data into your account yet. It's safe on the phone, and Tern will try again.",
        );
        if (live) setFallback(Fallback.Unconfirmed);
      });
    return () => {
      live = false;
    };
  }, [account, moveIn, toast, userId]);

  if (fallback === Fallback.Refused) {
    return (
      <PhoneBackend
        lapsed={{ userId, account: account.data, notice: NOT_SYNCED_NOTICE }}
      >
        {children}
      </PhoneBackend>
    );
  }
  // The phone keeps its own log as it is, so the account's isn't mixed into it.
  if (fallback === Fallback.Unconfirmed) {
    return <PhoneBackend>{children}</PhoneBackend>;
  }
  if (!backend) return <LoadingScreen />;
  return (
    <BackendProvider key={`account-${userId}`} backend={backend}>
      {children}
    </BackendProvider>
  );
}

/** Opened once and kept across sign-ins; `lapsed` copies the account's log down first. */
function PhoneBackend({
  lapsed,
  children,
}: {
  lapsed?: {
    userId: string;
    account: DataRepository;
    /** In place of "Plus has ended", once the account's log is copied. */
    notice?: string;
    /** In place of the message for a copy that failed. */
    failedNotice?: string;
    /** Shows `notice` even when nothing needed copying. */
    always?: boolean;
  };
  children: React.ReactNode;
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
      if (!lapsedFor && (await getLocalMeta(db, LocalMetaKey.SYNC_USER))) {
        const [{ waiting }] = await db.all<{ waiting: number }>(
          'SELECT COUNT(*) AS waiting FROM sync_outbox',
        );
        if (waiting === 0) {
          await stopSyncing(db);
          await local.data!.deleteAll();
        }
      }
      if (lapsedFor && account) {
        try {
          const copied = await copyToPhone(account, local.data!, db, lapsedFor);
          if (copied || always) {
            toast.show(
              notice ??
                'Tern Plus has ended, so your data is kept on this phone now. Renew in Settings › Account and data to sync it again.',
            );
          }
        } catch (e) {
          // Carry on with what the phone has; the copy is tried again next time.
          console.warn("Could not copy the account's log onto the phone", e);
          toast.show(
            failedNotice ??
              "Tern Plus has ended, and your account's data couldn't be copied onto this phone yet. Tern will try again.",
          );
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
        : local;
    };
    open().then(
      (next) => live && setBackend(next),
      (error) => {
        if (!live) return;
        // Rare (a full or damaged disk). Say so rather than lose what they log without a word.
        console.warn('Could not open the local database', error);
        toast.show(
          "Couldn't open Tern's storage on this phone. Nothing will be saved for now.",
        );
        setBackend(createBlankMemoryBackend());
      },
    );
    return () => {
      live = false;
    };
  }, [toast, lapsedFor, account, notice, failedNotice, always]);

  if (!backend) return <LoadingScreen />;
  return (
    <BackendProvider key={`phone-${lapsedFor ?? ''}`} backend={backend}>
      {children}
    </BackendProvider>
  );
}
