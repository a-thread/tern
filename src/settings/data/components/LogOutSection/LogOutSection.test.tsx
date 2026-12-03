import React from 'react';
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';

import { Alert } from 'react-native';
import { ToastProvider } from '@shared/state/ToastContext';
import { LogOutSection } from './LogOutSection';

let mockSignedIn = true;
const mockSignOut = jest.fn();
jest.mock('@/domain/auth/AuthContext', () => ({
  useAuth: () => ({
    session: mockSignedIn
      ? { user: { id: 'me', email: 'me@example.com' } }
      : null,
    signOut: mockSignOut,
  }),
}));

let mockSync: { syncNow: jest.Mock; pending: jest.Mock } | null = null;
jest.mock('@/domain/sync/SyncContext', () => ({ useSync: () => mockSync }));

function show() {
  render(
    <ToastProvider>
      <LogOutSection />
    </ToastProvider>,
  );
}

beforeEach(() => {
  mockSignedIn = true;
  mockSync = null;
  mockSignOut.mockReset();
});

describe('LogOutSection', () => {
  it('logs out when pressed', async () => {
    mockSignOut.mockResolvedValue(undefined);
    show();
    expect(screen.getByText('me@example.com')).toBeTruthy();
    fireEvent.press(screen.getByText('Log out'));
    await waitFor(() => expect(mockSignOut).toHaveBeenCalledTimes(1));
  });

  it('says so when logging out fails', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    mockSignOut.mockRejectedValue(new Error('offline'));
    show();
    fireEvent.press(screen.getByText('Log out'));
    expect(
      await screen.findByText("Couldn't log out — please try again."),
    ).toBeTruthy();
  });

  it('is hidden when signed out', () => {
    mockSignedIn = false;
    show();
    expect(screen.queryByText('Log out')).toBeNull();
  });

  it('sends what is waiting first, then logs out once it is all in the account', async () => {
    mockSync = {
      syncNow: jest.fn(async () => true),
      pending: jest.fn(async () => 0),
    };
    show();
    fireEvent.press(screen.getByText('Log out'));
    await waitFor(() => expect(mockSignOut).toHaveBeenCalledTimes(1));
    expect(mockSync.syncNow).toHaveBeenCalled();
  });

  it('asks before logging out with changes that have not reached the account', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    mockSync = {
      syncNow: jest.fn(async () => false),
      pending: jest.fn(async () => 2),
    };
    show();
    fireEvent.press(screen.getByText('Log out'));
    await waitFor(() => expect(alert).toHaveBeenCalled());
    expect(alert.mock.calls[0][1]).toMatch(
      /2 changes haven’t reached your account/,
    );
    expect(mockSignOut).not.toHaveBeenCalled();
    const buttons = alert.mock.calls[0][2]!;
    await buttons.find((b) => b.text === 'Log out')!.onPress!();
    expect(mockSignOut).toHaveBeenCalledTimes(1);
    alert.mockRestore();
  });
});
