import React from 'react';
import { Alert, Platform, Text } from 'react-native';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';

import { ToastProvider } from '@shared/state/ToastContext';
import { DataProvider } from '@/domain/settings/DataContext';
import type { DataRepository } from '@/domain/settings/data.repository';
import type { SubscriptionStatus } from '@/domain/subscription/models/subscription';
import { createMemorySubscriptionRepository } from '@/domain/subscription/subscription.repository';
import {
  SubscriptionProvider,
  useSubscription,
} from '@/domain/subscription/SubscriptionContext';
import { createMigratedSqlJsDb } from '@shared/backend/localDb.sqljs';
import { syncedData } from '@/accountMoves';
import {
  BackendProvider,
  createMemoryBackend,
  useBackend,
} from '@/BackendContext';
import { createLocalDataRepository } from '@/domain/settings/data.repository.local';
import { DataSection } from './DataSection';

let mockFile = '';
jest.mock('./utils/backupFile', () => ({
  pickExport: async () => mockFile,
}));
let mockSignedIn = true;
const mockSignOut = jest.fn();
jest.mock('@/domain/auth/AuthContext', () => ({
  useAuth: () => ({
    session: mockSignedIn ? { user: { id: 'me' } } : null,
    signOut: mockSignOut,
  }),
}));

const repo: DataRepository = {
  exportAll: jest.fn(),
  deleteAll: jest.fn(),
  deleteAccount: jest.fn(),
  importAll: jest.fn(),
};

const PLUS: SubscriptionStatus = {
  active: true,
  renews: true,
  expiresAt: '2026-11-21T12:00:00.000Z',
};
const NONE: SubscriptionStatus = {
  active: false,
  renews: false,
  expiresAt: null,
};

/** Shows once the store has answered for whoever is here, so the test asks after that. */
function Checked() {
  return useSubscription().checkedFor === (mockSignedIn ? 'me' : null) ? (
    <Text>checked</Text>
  ) : null;
}

async function show(status: SubscriptionStatus) {
  render(
    <ToastProvider>
      <SubscriptionProvider
        repo={createMemorySubscriptionRepository(status)}
        userId={mockSignedIn ? 'me' : null}
      >
        <DataProvider repo={repo}>
          <Checked />
          <DataSection />
        </DataProvider>
      </SubscriptionProvider>
    </ToastProvider>,
  );
  await screen.findByText('checked');
}

async function deleteAccountWith(status: SubscriptionStatus) {
  await show(status);
  fireEvent.press(screen.getByText('Delete my account'));
  const [, message, buttons] = jest.mocked(Alert.alert).mock.calls[0];
  return { message: message!, labels: (buttons ?? []).map((b) => b.text) };
}

// Jest runs as iPhone by default; Tern Plus is on Google Play for now.
beforeAll(() => {
  Object.defineProperty(Platform, 'OS', {
    get: () => 'android',
    configurable: true,
  });
});
beforeEach(() => {
  mockSignedIn = true;
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe('the rows, by where the data is', () => {
  it('with a synced account, every row says exactly what it touches', async () => {
    await show(PLUS);
    expect(
      screen.getByText('Save a file of everything, to restore from later'),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Add back what's in a Tern export. Anything already here stays.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Erase everything you've logged. Your account and Tern Plus stay.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText('Close your account and erase all your data'),
    ).toBeTruthy();
  });

  it('once Tern Plus has ended, keeps it short and leaves out deleting the data alone', async () => {
    await show(NONE);
    expect(screen.getByText('Save a file of everything')).toBeTruthy();
    expect(screen.getByText("Add back what's in a Tern export")).toBeTruthy();
    expect(screen.queryByText('Delete my data')).toBeNull();
    expect(screen.getByText('Delete my account')).toBeTruthy();
  });

  it('without an account, offers deleting what is on this phone, and no account to delete', async () => {
    mockSignedIn = false;
    await show(NONE);
    expect(screen.getByText('Erase everything on this phone')).toBeTruthy();
    expect(screen.queryByText('Delete my account')).toBeNull();
  });
});

describe('Delete my account', () => {
  it("warns that it doesn't cancel a subscription that will charge again, and offers the store", async () => {
    const { message, labels } = await deleteAccountWith({
      active: true,
      renews: true,
      expiresAt: '2026-11-21T12:00:00.000Z',
    });
    expect(message).toMatch(
      /doesn't cancel Tern Plus\. Cancel it in Google Play first/,
    );
    expect(labels).toEqual(['Cancel', 'Open Google Play', 'Delete account']);
  });

  it('says nothing about Plus when nothing will be charged', async () => {
    const { message, labels } = await deleteAccountWith({
      active: true,
      renews: false,
      expiresAt: null,
    });
    expect(message).not.toMatch(/Tern Plus/);
    expect(labels).toEqual(['Cancel', 'Delete account']);
  });
});

describe('Delete my data', () => {
  const warning = async () => {
    await show(PLUS);
    fireEvent.press(screen.getByText('Delete my data'));
    return jest.mocked(Alert.alert).mock.calls[0][1];
  };

  it('with an account, says you will be signed out and the login stays', async () => {
    expect(await warning()).toMatch(/from Tern\..*You'll be signed out/);
  });

  it('without one, says it erases this phone', async () => {
    mockSignedIn = false;
    expect(await warning()).toMatch(/from this phone\..*Tern starts fresh/);
  });

  it('does not say the delete failed when only signing out did', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    mockSignOut.mockRejectedValueOnce(new Error('offline'));
    await warning();
    const buttons = jest.mocked(Alert.alert).mock.calls[0][2]!;
    await act(async () => buttons.find((b) => b.text === 'Delete')!.onPress!());
    expect(repo.deleteAll).toHaveBeenCalled();
    expect(screen.queryByText(/Couldn.t delete your data/)).toBeNull();
    // Still signed in, so the rows have to work again.
    expect(
      screen.getByRole('button', { name: /Delete my data/ }),
    ).not.toBeDisabled();
  });
});

describe('Restore from a file', () => {
  // The app's own chain: the section, the backend's reload wrapper, then the phone's database.
  function FromBackend() {
    return (
      <DataProvider repo={useBackend().data}>
        <Checked />
        <DataSection />
      </DataProvider>
    );
  }

  /** Restores a file holding one setting; returns the settings saved before and after. */
  async function restore(status: SubscriptionStatus, saved: object | null) {
    const db = await createMigratedSqlJsDb();
    if (saved) {
      await db.run(
        "INSERT INTO settings (id, data, updated_at) VALUES (1, ?, '2026-10-01')",
        [JSON.stringify(saved)],
      );
    }
    const phone = createLocalDataRepository(db);
    const data = mockSignedIn
      ? syncedData(phone, repo, db, 'me')
      : createLocalDataRepository(db);
    mockFile = JSON.stringify({
      ...(await phone.exportAll()),
      settings: { stepGoal: 3000 },
      restDays: [{ day: '2026-10-18' }],
    });
    render(
      <ToastProvider>
        <SubscriptionProvider
          repo={createMemorySubscriptionRepository(status)}
          userId={mockSignedIn ? 'me' : null}
        >
          <BackendProvider backend={{ ...createMemoryBackend(), data }}>
            <FromBackend />
          </BackendProvider>
        </SubscriptionProvider>
      </ToastProvider>,
    );
    await screen.findByText('checked');
    fireEvent.press(screen.getByText('Restore from a file'));
    await waitFor(() => expect(Alert.alert).toHaveBeenCalled());
    const [, , buttons] = jest.mocked(Alert.alert).mock.calls[0];
    await act(async () => {
      buttons!.find((b) => b.text === 'Restore')!.onPress!();
    });
    await screen.findByText(/Restored 1/);
    return (await phone.exportAll()).settings;
  }

  it('with an account, keeps your settings, as the dialog says', async () => {
    const mine = { stepGoal: 8000, firstName: 'Sam' };
    expect(await restore(PLUS, mine)).toEqual(mine);
  });

  it('with an account that never saved settings, saves none', async () => {
    expect(await restore(PLUS, null)).toBeNull();
  });

  it("without one, replaces them with the file's, as the dialog says", async () => {
    mockSignedIn = false;
    expect(await restore(NONE, { stepGoal: 8000 })).toEqual({ stepGoal: 3000 });
  });
});
