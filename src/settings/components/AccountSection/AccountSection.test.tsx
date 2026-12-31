import React from 'react';
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';

import { AccountSection } from './AccountSection';

let mockAuth: { session: object | null; signOut?: () => Promise<void> } = {
  session: null,
};
jest.mock('@/domain/auth/AuthContext', () => ({
  useAuth: () => mockAuth,
}));
const mockShow = jest.fn();
jest.mock('@shared/state/ToastContext', () => ({
  useToast: () => ({ show: mockShow }),
}));

const mockConfig: { version?: string } = {};
// A getter, because the hoisted import evaluates this factory before mockConfig is assigned.
jest.mock('expo-constants', () => ({
  __esModule: true,
  default: {
    get expoConfig() {
      return mockConfig;
    },
  },
}));

describe('AccountSection', () => {
  it('shows the version the build was made with', () => {
    mockConfig.version = '0.2.3';
    render(<AccountSection />);
    expect(screen.getByText('Tern 0.2.3')).toBeTruthy();
  });

  it('shows just the name when the version is unknown', () => {
    delete mockConfig.version;
    render(<AccountSection />);
    expect(screen.getByText('Tern')).toBeTruthy();
  });

  it('says when signing out fails', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    mockAuth = {
      session: {},
      signOut: () => Promise.reject(new Error('offline')),
    };
    render(<AccountSection />);
    fireEvent.press(screen.getByText('Sign out'));
    await waitFor(() =>
      expect(mockShow).toHaveBeenCalledWith(
        "Couldn't log out — please try again.",
      ),
    );
  });
});
