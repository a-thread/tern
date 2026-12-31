import type { NavigationState } from '@react-navigation/native';
import {
  lastNavigation,
  rememberNavigation,
} from './navigation/navigationMemory';
import React, { useEffect, useState } from 'react';
import {
  AppState,
  type AppStateStatus,
  Modal,
  Platform,
  Pressable,
  Text,
} from 'react-native';
import { FullWindowOverlay } from 'react-native-screens';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import type { LocalDb } from '@shared/backend/localDb';
import {
  getLocalMeta,
  LocalMetaKey,
  setLocalMeta,
} from '@shared/backend/localMeta';
import { ToastProvider } from '@shared/state/ToastContext';
import { type Account, useBackend } from './BackendContext';
import type { SubscriptionRepository } from './domain/subscription/subscription.repository';
import AuthGate from './AuthGate';
import { useHealthConsent } from './domain/consent/HealthConsentContext';
import {
  type ConsentRepository,
  createMemoryConsentRepository,
} from './domain/consent/consent.repository';
import { HealthConsent } from './domain/consent/models/healthConsent';

// Every test here renders the whole app on sql.js; the first also pays for loading it, which can
// pass Jest's 5s default on a cold CI runner.
jest.setTimeout(15000);

// Its notifications aren't what's under test.
jest.mock('./auth-gate/components/TrialReminderSync/TrialReminderSync', () => ({
  TrialReminderSync: () => null,
}));
// Supabase configured: the real gate, with its sign-in states.
jest.mock('@shared/backend/supabase', () => ({
  isBackendConfigured: true,
  supabase: null,
}));

// The phone's database, played by sql.js: the same one for the whole of a test.
let mockPhoneDb: LocalDb;
jest.mock('@shared/backend/localDb.expo', () => ({
  openLocalDb: async () => mockPhoneDb,
}));

jest.mock('./domain/activity/steps.health', () => ({
  createHealthStepsRepository: () => null,
}));
jest.mock('./domain/movement/movement.health', () => ({
  createHealthWorkouts: () => null,
}));

// The account is played by a second database, and Tern Plus by a repository each test sets.
let mockAccount: Account;
let mockAccountDb: LocalDb;
let mockPlus: SubscriptionRepository;
jest.mock('./BackendContext', () => ({
  ...jest.requireActual('./BackendContext'),
  createAccount: () => mockAccount,
  createPurchaseRepositories: () => ({
    subscription: mockPlus,
    tipJar: jest
      .requireActual('./domain/tip-jar/tipJar.repository')
      .createMemoryTipJarRepository(),
  }),
}));

const mockAuth = {
  loading: false,
  session: null as { user: { id: string; email: string } } | null,
  signingIn: false,
  passwordRecoveryPending: false,
  startOnSignUp: false,
  openSignIn: jest.fn(),
  closeSignIn: jest.fn(),
  signIn: jest.fn(),
  signUp: jest.fn(),
  sendPasswordReset: jest.fn(),
  updatePassword: jest.fn(),
  signOut: jest.fn(),
};
// The sign-in screens close at once rather than sliding down.
jest.mock('@shared/hooks/useReduceMotion', () => ({
  useReduceMotion: () => true,
}));
jest.mock('./domain/auth/AuthContext', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => children,
  useAuth: () => mockAuth,
}));

const { createLocalBackend }: typeof import('./BackendContext') =
  jest.requireActual('./BackendContext');
const { createMigratedSqlJsDb } = jest.requireActual(
  '@shared/backend/localDb.sqljs',
);
const { createMemorySubscriptionRepository } = jest.requireActual(
  './domain/subscription/subscription.repository',
);
const { createLocalDataRepository } = jest.requireActual(
  './domain/settings/data.repository.local',
);
const { createLocalRestDaysRepository } = jest.requireActual(
  './domain/activity/restDays.repository.local',
);
const { createLocalDbSyncServer } = jest.requireActual(
  '@shared/backend/sync/syncServer.mock',
);
const { createMemoryCommonFoodsRepository } = jest.requireActual(
  './domain/common-foods/commonFoods.repository',
);

const PLUS = { active: true, renews: true, expiresAt: null };
const NO_PLUS = { active: false, renews: false, expiresAt: null };

let mounts = 0;

function Probe() {
  const backend = useBackend();
  const consent = useHealthConsent();
  const [restDays, setRestDays] = useState<number | null>(null);
  useEffect(() => {
    mounts++;
    backend.restDays
      .load('2026-01-01', '2026-12-31')
      .then((days) => setRestDays(days.length));
  }, [backend]);
  return (
    <>
      <Text>{restDays === null ? 'loading' : `${restDays} rest days`}</Text>
      <Pressable
        onPress={() => backend.restDays.add('2026-10-18')}
        accessibilityRole='button'
      >
        <Text>Rest</Text>
      </Pressable>
      <Pressable
        onPress={() => backend.data!.deleteAll()}
        accessibilityRole='button'
      >
        <Text>Erase</Text>
      </Pressable>
      <Pressable
        onPress={() => backend.data!.deleteAccount()}
        accessibilityRole='button'
      >
        <Text>Close account</Text>
      </Pressable>
      {consent?.given ? (
        <Pressable
          onPress={() => consent.withdraw().catch(() => {})}
          accessibilityRole='button'
        >
          <Text>Withdraw</Text>
        </Pressable>
      ) : null}
      {consent && !consent.given ? (
        <Pressable onPress={consent.ask} accessibilityRole='button'>
          <Text>Turn on sync</Text>
        </Pressable>
      ) : null}
    </>
  );
}

const app = () => (
  <SafeAreaProvider
    initialMetrics={{
      frame: { x: 0, y: 0, width: 390, height: 844 },
      insets: { top: 0, left: 0, right: 0, bottom: 0 },
    }}
  >
    <ToastProvider>
      <AuthGate>
        <Probe />
      </AuthGate>
    </ToastProvider>
  </SafeAreaProvider>
);

const phoneRestDays = () =>
  createLocalBackend(mockPhoneDb).restDays.load('2026-01-01', '2026-12-31');
const accountRest = () => createLocalRestDaysRepository(mockAccountDb);
const accountRestDays = () =>
  accountRest()
    .load('2026-01-01', '2026-12-31')
    .then((d: string[]) => d.sort());
const syncsWith = () => getLocalMeta(mockPhoneDb, LocalMetaKey.SYNC_USER);

beforeEach(async () => {
  mounts = 0;
  mockAuth.signingIn = false;
  mockAuth.session = null;
  mockPhoneDb = await createMigratedSqlJsDb();
  mockAccountDb = await createMigratedSqlJsDb();
  mockAccount = {
    data: createLocalDataRepository(mockAccountDb),
    syncServer: createLocalDbSyncServer(mockAccountDb),
    commonFoods: createMemoryCommonFoodsRepository(),
  };
  mockPlus = createMemorySubscriptionRepository();
});

describe('AuthGate without an account', () => {
  it('opens straight onto the phone database', async () => {
    render(app());
    expect(await screen.findByText('0 rest days')).toBeTruthy();
  });

  it('shows the sign-in screens over the whole window on iOS, only once asked for', async () => {
    render(app());
    await screen.findByText('0 rest days');
    expect(screen.queryByText('Forgot password?')).toBeNull();

    mockAuth.signingIn = true;
    await act(async () => screen.rerender(app()));
    await screen.findByText('Forgot password?');
    // A root `Modal` can't present over a native sheet (Settings, a ternary) on iOS.
    expect(screen.UNSAFE_queryByType(Modal)).toBeNull();
    expect(screen.UNSAFE_getByType(FullWindowOverlay)).toBeTruthy();
  });

  it('presents the sign-in screens as a modal on Android, which Back closes', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    mockAuth.closeSignIn.mockClear();
    render(app());
    await screen.findByText('0 rest days');

    mockAuth.signingIn = true;
    await act(async () => screen.rerender(app()));
    await screen.findByText('Forgot password?');
    const modal = screen.UNSAFE_getByType(Modal);
    expect(modal.props.visible).toBe(true);

    // Android's back button leaves them, as "Not now" does.
    fireEvent(modal, 'requestClose');
    expect(mockAuth.closeSignIn).toHaveBeenCalled();
    jest.restoreAllMocks();
  });

  it('keeps the app where it was under the sign-in screens, so closing them goes back there', async () => {
    const ui = render(app());
    await screen.findByText('0 rest days');

    mockAuth.signingIn = true;
    await act(async () => ui.rerender(app()));
    await screen.findByText('Forgot password?');
    mockAuth.signingIn = false;
    await act(async () => ui.rerender(app()));

    expect(screen.queryByText('Forgot password?')).toBeNull();
    expect(screen.getByText('0 rest days')).toBeTruthy();
    // Never unmounted, so nothing (Settings, a scroll position) had to be rebuilt.
    expect(mounts).toBe(1);
  });

  it('reloads the app from the emptied database after "Delete my data"', async () => {
    render(app());
    await screen.findByText('0 rest days');
    await act(async () => fireEvent.press(screen.getByText('Rest')));
    await act(async () => fireEvent.press(screen.getByText('Erase')));
    expect(await screen.findByText('0 rest days')).toBeTruthy();
    expect(mounts).toBe(2);
  });
});

describe('signing in', () => {
  const inSettings = { index: 1 } as unknown as NavigationState;
  afterEach(() => rememberNavigation(undefined));

  it('starts on Today, not back in Settings; a refreshed session keeps the place', async () => {
    mockPlus = createMemorySubscriptionRepository(PLUS);
    const ui = render(app());
    await screen.findByText('0 rest days');
    rememberNavigation(inSettings);

    mockAuth.session = { user: { id: 'me', email: 'me@example.com' } };
    ui.rerender(app());
    await waitFor(async () => expect(await syncsWith()).toBe('me'));
    expect(lastNavigation()).toBeUndefined();

    rememberNavigation(inSettings);
    mockAuth.session = { user: { id: 'me', email: 'me@example.com' } };
    ui.rerender(app());
    expect(lastNavigation()).toBe(inSettings);
  });
});

describe('AuthGate signed in', () => {
  beforeEach(() => {
    mockAuth.session = { user: { id: 'me', email: 'me@example.com' } };
  });

  it("with Plus, moves the phone's log into the account and keeps the account's log on the phone, synced", async () => {
    mockPlus = createMemorySubscriptionRepository(PLUS);
    await createLocalBackend(mockPhoneDb).restDays.add('2026-10-17');
    await accountRest().add('2026-10-18');
    render(app());
    expect(await screen.findByText('2 rest days')).toBeTruthy();
    expect(await accountRestDays()).toEqual(['2026-10-17', '2026-10-18']);
    expect((await phoneRestDays()).sort()).toEqual([
      '2026-10-17',
      '2026-10-18',
    ]);
    expect(await syncsWith()).toBe('me');
    expect(
      await screen.findByText(
        'Moved 1 entry from this phone into your account.',
      ),
    ).toBeTruthy();
  });

  it('brings the server up to date with Plus before moving anything in', async () => {
    mockPlus = createMemorySubscriptionRepository(PLUS);
    await createLocalBackend(mockPhoneDb).restDays.add('2026-10-17');
    const order: string[] = [];
    const push = mockAccount.syncServer.push;
    mockAccount = {
      ...mockAccount,
      syncPlus: async () => {
        order.push('sync');
        return true;
      },
      syncServer: {
        ...mockAccount.syncServer,
        push: async (changes) => {
          order.push('move');
          return push(changes);
        },
      },
    };
    render(app());
    await screen.findByText('1 rest days');
    expect(order).toEqual(['sync', 'move']);
  });

  it('still opens the account when the server could not be brought up to date', async () => {
    mockPlus = createMemorySubscriptionRepository(PLUS);
    mockAccount = {
      ...mockAccount,
      syncPlus: async () => {
        throw new Error('offline');
      },
    };
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    render(app());
    expect(await screen.findByText('0 rest days')).toBeTruthy();
    warn.mockRestore();
  });

  it('saves to the phone when the server says the account has no Plus, since the account would refuse every save', async () => {
    mockPlus = createMemorySubscriptionRepository(PLUS);
    await accountRest().add('2026-10-17');
    mockAccount = { ...mockAccount, syncPlus: async () => false };
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    render(app());
    // The account's log comes along, so nothing already saved goes missing.
    expect(await screen.findByText('1 rest days')).toBeTruthy();
    expect(await screen.findByText(/Your account can't sync yet/)).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByText('Rest')));
    expect(await phoneRestDays()).toEqual(['2026-10-17', '2026-10-18']);
    expect(await accountRestDays()).toEqual(['2026-10-17']);
    warn.mockRestore();
  });

  it("once Plus has ended, copies the account's log onto the phone and carries on there", async () => {
    mockPlus = createMemorySubscriptionRepository(NO_PLUS);
    await accountRest().add('2026-10-18');
    render(app());
    expect(await screen.findByText('1 rest days')).toBeTruthy();
    expect(await phoneRestDays()).toEqual(['2026-10-18']);
    // The phone's copy stands on its own: the account changing doesn't touch it.
    await accountRest().remove('2026-10-18');
    expect(await phoneRestDays()).toEqual(['2026-10-18']);
    expect(await accountRestDays()).toEqual([]);
  });

  it('once Plus has ended, the renew paywall shows when asked for', async () => {
    mockPlus = createMemorySubscriptionRepository(NO_PLUS);
    mockAuth.signingIn = true;
    render(app());
    expect(await screen.findByText('Tern Plus')).toBeTruthy();
  });

  it("when the store cannot be reached, keeps the phone's own log as it is and moves nothing", async () => {
    mockPlus = createMemorySubscriptionRepository(NO_PLUS);
    mockPlus.identify = async () => {
      throw new Error('offline');
    };
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    await createLocalBackend(mockPhoneDb).restDays.add('2026-10-17');
    await accountRest().add('2026-10-18');
    render(app());
    expect(await screen.findByText('1 rest days')).toBeTruthy();
    expect(await phoneRestDays()).toEqual(['2026-10-17']);
    expect(await accountRestDays()).toEqual(['2026-10-18']);
    expect(await syncsWith()).toBeNull();
    warn.mockRestore();
  });

  it.each(['Erase', 'Close account'])(
    '"%s" reaches the account while Plus can’t be confirmed',
    async (button) => {
      mockPlus = createMemorySubscriptionRepository(NO_PLUS);
      mockPlus.identify = async () => {
        throw new Error('offline');
      };
      const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
      await createLocalBackend(mockPhoneDb).restDays.add('2026-10-17');
      await accountRest().add('2026-10-18');
      render(app());
      await screen.findByText('1 rest days');
      await act(async () => fireEvent.press(screen.getByText(button)));
      await waitFor(async () => expect(await accountRestDays()).toEqual([]));
      expect(await phoneRestDays()).toEqual([]);
      warn.mockRestore();
    },
  );

  it('when the store cannot be reached and the server says no Plus, saves to the phone', async () => {
    mockPlus = createMemorySubscriptionRepository(NO_PLUS);
    mockPlus.identify = async () => {
      throw new Error('offline');
    };
    await accountRest().add('2026-10-17');
    mockAccount = { ...mockAccount, syncPlus: async () => false };
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    render(app());
    expect(await screen.findByText('1 rest days')).toBeTruthy();
    expect(await screen.findByText(/Your account can't sync yet/)).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByText('Rest')));
    expect(await phoneRestDays()).toEqual(['2026-10-17', '2026-10-18']);
    expect(await accountRestDays()).toEqual(['2026-10-17']);
    warn.mockRestore();
  });
});

describe('AuthGate when setting up the account fails', () => {
  let warn: jest.SpyInstance;
  beforeEach(() => {
    mockAuth.session = { user: { id: 'me', email: 'me@example.com' } };
    mockPlus = createMemorySubscriptionRepository(PLUS);
    warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => warn.mockRestore());

  /** Makes building the synced backend throw, as a passing database error would. */
  const breakAccount = () => {
    mockAccount = { ...mockAccount };
    Object.defineProperty(mockAccount, 'commonFoods', {
      get: () => {
        throw new Error('database is locked');
      },
    });
  };

  it("keeps a signed-in user's log on the phone", async () => {
    await accountRest().add('2026-10-18');
    const first = render(app());
    await screen.findByText('1 rest days');
    first.unmount();

    breakAccount();
    render(app());
    expect(await screen.findByText('1 rest days')).toBeTruthy();
    expect(await phoneRestDays()).toEqual(['2026-10-18']);
    expect(await syncsWith()).toBe('me');
  });

  it('says nothing about it once they have signed out', async () => {
    let finish = () => {};
    const syncPlus = jest.fn(
      () => new Promise<boolean>((resolve) => (finish = () => resolve(true))),
    );
    breakAccount();
    Object.defineProperty(mockAccount, 'syncPlus', { value: syncPlus });
    const ui = render(app());
    await waitFor(() => expect(syncPlus).toHaveBeenCalled());

    mockAuth.session = null;
    await act(async () => ui.rerender(app()));
    await screen.findByText('0 rest days');
    await act(async () => finish());
    await waitFor(() => expect(warn).toHaveBeenCalled());
    expect(screen.queryByText(/Couldn't move this phone/)).toBeNull();
  });

  it('moves over to the account once the store confirms Plus', async () => {
    let report: Parameters<SubscriptionRepository['onChange']>[0] = () => {};
    mockPlus.identify = async () => {
      throw new Error('offline');
    };
    mockPlus.onChange = (listener) => {
      report = listener;
      return () => {};
    };
    await createLocalBackend(mockPhoneDb).restDays.add('2026-10-17');
    await accountRest().add('2026-10-18');
    render(app());
    await screen.findByText('1 rest days');

    await act(async () => report(PLUS));
    expect(await screen.findByText('2 rest days')).toBeTruthy();
    expect(await syncsWith()).toBe('me');
  });
});

describe('AuthGate logging out of a synced account', () => {
  beforeEach(() => {
    mockAuth.session = { user: { id: 'me', email: 'me@example.com' } };
    mockPlus = createMemorySubscriptionRepository(PLUS);
  });

  it("takes the account's log off the phone once everything is in the account", async () => {
    await accountRest().add('2026-10-18');
    const ui = render(app());
    expect(await screen.findByText('1 rest days')).toBeTruthy();

    mockAuth.session = null;
    await act(async () => ui.rerender(app()));
    expect(await screen.findByText('0 rest days')).toBeTruthy();
    expect(await phoneRestDays()).toEqual([]);
    expect(await syncsWith()).toBeNull();
    expect(await accountRestDays()).toEqual(['2026-10-18']);
  });

  it('erasing from the phone once logged out erases nothing from the account later', async () => {
    await accountRest().add('2026-10-17');
    const ui = render(app());
    await screen.findByText('1 rest days');
    await act(async () => fireEvent.press(screen.getByText('Rest')));
    mockAuth.session = null;
    await act(async () => ui.rerender(app()));
    await screen.findByText('2 rest days');

    await act(async () => fireEvent.press(screen.getByText('Erase')));
    await screen.findByText('0 rest days');
    mockAuth.session = { user: { id: 'me', email: 'me@example.com' } };
    await act(async () => ui.rerender(app()));
    expect(await screen.findByText('1 rest days')).toBeTruthy();
    expect(await accountRestDays()).toEqual(['2026-10-17']);
  });

  it('keeps it, and what is waiting to send, when not everything has reached the account', async () => {
    await accountRest().add('2026-10-17');
    const ui = render(app());
    await screen.findByText('1 rest days');
    // Logged and not yet sent (nothing here sends it).
    await act(async () => fireEvent.press(screen.getByText('Rest')));

    mockAuth.session = null;
    await act(async () => ui.rerender(app()));
    expect(await screen.findByText('2 rest days')).toBeTruthy();
    expect(await syncsWith()).toBe('me');
  });
});

describe('AuthGate health data consent', () => {
  let consent: ConsentRepository;
  const CONSENT_TITLE = 'Health data consent';

  beforeEach(async () => {
    mockAuth.session = { user: { id: 'me', email: 'me@example.com' } };
    mockPlus = createMemorySubscriptionRepository(PLUS);
    consent = createMemoryConsentRepository();
    mockAccount = { ...mockAccount, consent };
  });

  it('asks before anything syncs, and moves nothing until agreed', async () => {
    await createLocalBackend(mockPhoneDb).restDays.add('2026-10-17');
    const syncPlus = jest.fn(async () => true);
    mockAccount = { ...mockAccount, syncPlus };
    render(app());
    expect(await screen.findByText(CONSENT_TITLE)).toBeTruthy();
    expect(syncPlus).not.toHaveBeenCalled();
    expect(await phoneRestDays()).toEqual(['2026-10-17']);
    expect(await accountRestDays()).toEqual([]);
  });

  it('records the current policy version on agreeing, then moves the log in', async () => {
    await createLocalBackend(mockPhoneDb).restDays.add('2026-10-17');
    render(app());
    await screen.findByText(CONSENT_TITLE);
    await act(async () => fireEvent.press(screen.getByText('Agree and sync')));
    expect(await screen.findByText('1 rest days')).toBeTruthy();
    expect((await consent.get())?.policyVersion).toBe(
      HealthConsent.POLICY_VERSION,
    );
    expect(await accountRestDays()).toEqual(['2026-10-17']);
    expect(await phoneRestDays()).toEqual(['2026-10-17']);
  });

  it('asks again when the policy has moved on since consent was given', async () => {
    await consent.give('2020-01');
    render(app());
    expect(await screen.findByText(CONSENT_TITLE)).toBeTruthy();
  });

  it('goes straight to the account once consent to this policy is given', async () => {
    await consent.give(HealthConsent.POLICY_VERSION);
    await accountRest().add('2026-10-18');
    render(app());
    expect(await screen.findByText('1 rest days')).toBeTruthy();
    expect(screen.queryByText(CONSENT_TITLE)).toBeNull();
  });

  it('"Not now" keeps everything on the phone, with the account\'s log copied down', async () => {
    await accountRest().add('2026-10-17');
    render(app());
    await screen.findByText(CONSENT_TITLE);
    await act(async () => fireEvent.press(screen.getByText('Not now')));
    expect(await screen.findByText('1 rest days')).toBeTruthy();
    expect(await screen.findByText(/Sync is off/)).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByText('Rest')));
    expect(await phoneRestDays()).toEqual(['2026-10-17', '2026-10-18']);
    expect(await accountRestDays()).toEqual(['2026-10-17']);
    expect(await consent.get()).toBeNull();
  });

  it('after "Not now", turning on sync from Settings asks again and moves the log in', async () => {
    render(app());
    await screen.findByText(CONSENT_TITLE);
    await act(async () => fireEvent.press(screen.getByText('Not now')));
    await act(async () => fireEvent.press(await screen.findByText('Rest')));
    await act(async () =>
      fireEvent.press(await screen.findByText('Turn on sync')),
    );
    await act(async () =>
      fireEvent.press(await screen.findByText('Agree and sync')),
    );
    expect(await screen.findByText('Withdraw')).toBeTruthy();
    expect((await consent.get())?.policyVersion).toBe(
      HealthConsent.POLICY_VERSION,
    );
    expect(await accountRestDays()).toEqual(['2026-10-18']);
  });

  it('says sync is off on a later "Not now" too, when nothing new is copied', async () => {
    // The account's log came down on an earlier "Not now".
    await setLocalMeta(mockPhoneDb, LocalMetaKey.COPIED_FROM_ACCOUNT, 'me');
    render(app());
    await screen.findByText(CONSENT_TITLE);
    await act(async () => fireEvent.press(screen.getByText('Not now')));
    expect(await screen.findByText(/Sync is off/)).toBeTruthy();
  });

  it('says sync is off, not that Plus ended, when the copy down fails', async () => {
    mockAccount = {
      ...mockAccount,
      data: {
        ...mockAccount.data,
        exportAll: async () => {
          throw new Error('offline');
        },
      },
    };
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    render(app());
    await screen.findByText(CONSENT_TITLE);
    await act(async () => fireEvent.press(screen.getByText('Not now')));
    expect(
      await screen.findByText(/Sync is off, so Tern is saving to this phone/),
    ).toBeTruthy();
    expect(screen.queryByText(/Tern Plus has ended/)).toBeNull();
    warn.mockRestore();
  });

  const withdrawElsewhere = async () => {
    await consent.withdraw();
    await createLocalDataRepository(mockAccountDb).deleteAll();
  };

  async function syncedPhone() {
    await consent.give(HealthConsent.POLICY_VERSION);
    await createLocalBackend(mockPhoneDb).restDays.add('2026-10-17');
    render(app());
    await screen.findByText('1 rest days');
    await waitFor(async () =>
      expect(await accountRestDays()).toEqual(['2026-10-17']),
    );
  }

  const agreeAgain = async () => {
    await act(async () => fireEvent.press(screen.getByText('Agree and sync')));
    await waitFor(async () =>
      expect(await accountRestDays()).toEqual(['2026-10-17']),
    );
  };

  /** Returns what brings the app back to the foreground. */
  function watchForeground() {
    const listeners: ((state: AppStateStatus) => void)[] = [];
    // Not restored: that would strip React Native's own mock for the tests after.
    jest
      .spyOn(AppState, 'addEventListener')
      .mockImplementation((_, listener) => {
        listeners.push(listener as (state: AppStateStatus) => void);
        return { remove: jest.fn() };
      });
    return () => listeners.forEach((listen) => listen('active'));
  }

  it('does not ask again while this phone is still withdrawing', async () => {
    let erased = () => {};
    const erasing = new Promise<void>((resolve) => {
      erased = resolve;
    });
    mockAccount = {
      ...mockAccount,
      data: { ...mockAccount.data, deleteAll: () => erasing },
    };
    const foreground = watchForeground();
    await syncedPhone();

    // Braces, so `act` doesn't wait for the withdrawal held open here.
    await act(async () => {
      fireEvent.press(screen.getByText('Withdraw'));
    });
    await waitFor(async () => expect(await consent.get()).toBeNull());
    await act(async () => foreground());
    expect(screen.queryByText(CONSENT_TITLE)).toBeNull();

    await act(async () => erased());
    expect(await screen.findByText(/Consent withdrawn/)).toBeTruthy();
  });

  it('stops syncing when consent was withdrawn on another phone', async () => {
    await syncedPhone();
    screen.unmount();
    await withdrawElsewhere();

    render(app());
    await screen.findByText(CONSENT_TITLE);
    expect(await syncsWith()).toBeNull();
    expect(await phoneRestDays()).toEqual(['2026-10-17']);
    await agreeAgain();
  });

  it('notices the withdrawal on coming back to the foreground', async () => {
    const foreground = watchForeground();
    await syncedPhone();
    await withdrawElsewhere();

    await act(async () => foreground());
    await screen.findByText(CONSENT_TITLE);
    expect(await syncsWith()).toBeNull();
    expect(await phoneRestDays()).toEqual(['2026-10-17']);
    await agreeAgain();
  });

  it('offline, goes by the consent this phone last saw instead of asking again', async () => {
    await consent.give(HealthConsent.POLICY_VERSION);
    const online = render(app());
    await screen.findByText('0 rest days');
    online.unmount();

    mockAccount = {
      ...mockAccount,
      consent: {
        ...consent,
        get: async () => {
          throw new Error('offline');
        },
      },
    };
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    render(app());
    expect(await screen.findByText('0 rest days')).toBeTruthy();
    expect(screen.queryByText(CONSENT_TITLE)).toBeNull();
    warn.mockRestore();
  });

  it('offline, asks when this phone has no consent on record for the account', async () => {
    // Another account's consent doesn't count.
    await setLocalMeta(
      mockPhoneDb,
      LocalMetaKey.HEALTH_CONSENT,
      JSON.stringify({
        userId: 'other',
        policyVersion: HealthConsent.POLICY_VERSION,
        consentedAt: '2026-11-22T10:00:00Z',
      }),
    );
    mockAccount = {
      ...mockAccount,
      consent: {
        ...consent,
        get: async () => {
          throw new Error('offline');
        },
      },
    };
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    render(app());
    expect(await screen.findByText(CONSENT_TITLE)).toBeTruthy();
    warn.mockRestore();
  });

  it("withdrawing on a shared phone clears another account's copy instead of mixing logs", async () => {
    await consent.give(HealthConsent.POLICY_VERSION);
    // The phone still holds another account's copy from when its Plus ended.
    await createLocalBackend(mockPhoneDb).restDays.add('2026-10-01');
    await setLocalMeta(mockPhoneDb, LocalMetaKey.COPIED_FROM_ACCOUNT, 'other');
    await accountRest().add('2026-10-18');
    render(app());
    await screen.findByText('1 rest days');
    await act(async () => fireEvent.press(screen.getByText('Withdraw')));
    expect(await screen.findByText(/Consent withdrawn/)).toBeTruthy();
    expect(await phoneRestDays()).toEqual(['2026-10-18']);
  });

  it.each(['the server cannot be read', 'consent cannot be withdrawn'])(
    'keeps syncing when withdrawing fails because %s',
    async (failure) => {
      await consent.give(HealthConsent.POLICY_VERSION);
      await accountRest().add('2026-10-18');
      render(app());
      await screen.findByText('1 rest days');
      const fail = jest.fn(async () => {
        throw new Error('offline');
      });
      if (failure === 'the server cannot be read') {
        mockAccount.data.exportAll = fail;
      } else {
        consent.withdraw = fail;
      }

      await act(async () => fireEvent.press(screen.getByText('Withdraw')));
      await waitFor(() => expect(fail).toHaveBeenCalled());
      expect(await syncsWith()).toBe('me');
      expect(await accountRestDays()).toEqual(['2026-10-18']);
    },
  );

  it('withdrawing copies the log to the phone, then erases the account and stops syncing', async () => {
    await consent.give(HealthConsent.POLICY_VERSION);
    await accountRest().add('2026-10-18');
    render(app());
    await screen.findByText('1 rest days');
    await act(async () => fireEvent.press(screen.getByText('Withdraw')));
    expect(await screen.findByText(/Consent withdrawn/)).toBeTruthy();
    expect(await phoneRestDays()).toEqual(['2026-10-18']);
    expect(await accountRestDays()).toEqual([]);
    expect(await consent.get()).toBeNull();
    expect(await screen.findByText('1 rest days')).toBeTruthy();
    expect(screen.queryByText('Withdraw')).toBeNull();
    expect(await syncsWith()).toBeNull();
  });
});
