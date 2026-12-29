import React from 'react';
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ToastProvider } from '@shared/state/ToastContext';
import { createMemoryBackend } from '@/BackendContext';
import { SettingsProvider } from '@/domain/settings/SettingsContext';
import { mockPlus } from '@/domain/subscription/subscription.mock';
import { WaypointsProvider } from '@/domain/waypoints/WaypointsContext';
import { TernaryProvider } from '@/domain/ternary/TernaryContext';
import {
  createMemoryTernaryRepository,
  type TernaryRepository,
} from '@/domain/ternary/ternary.repository';
import { takeRememberedJoin } from '@/domain/ternary/pendingJoin.repository';
import JoinTernaryScreen from './JoinTernaryScreen';

jest.mock(
  '@/domain/subscription/SubscriptionContext',
  () =>
    jest.requireActual('@/domain/subscription/subscription.mock')
      .subscriptionContextMock,
);
const mockAuth = { session: null as object | null, openSignIn: jest.fn() };
jest.mock('@/domain/auth/AuthContext', () => ({ useAuth: () => mockAuth }));
const mockGoBack = jest.fn();
const mockLeave = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({
    navigate: jest.fn(),
    goBack: mockGoBack,
    getParent: () => ({ goBack: mockLeave }),
  }),
}));

const metrics = {
  frame: { x: 0, y: 0, width: 360, height: 800 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};
const route = {
  key: 'j',
  name: 'JoinTernary' as const,
  params: { code: 'KTW4QP' },
};

// No ternary repository: no account with Tern Plus on this phone.
function open(repo?: TernaryRepository) {
  const backend = createMemoryBackend();
  render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ToastProvider>
        <SettingsProvider repo={backend.settings}>
          <WaypointsProvider repo={backend.waypoints}>
            <TernaryProvider repo={repo}>
              <JoinTernaryScreen route={route} />
            </TernaryProvider>
          </WaypointsProvider>
        </SettingsProvider>
      </ToastProvider>
    </SafeAreaProvider>,
  );
}

beforeEach(() => {
  mockPlus.active = false;
});

describe('joining without Tern Plus', () => {
  beforeEach(async () => {
    mockAuth.openSignIn.mockClear();
    mockGoBack.mockClear();
    mockLeave.mockClear();
    await takeRememberedJoin();
  });

  it('says it needs Tern Plus, and signs up keeping the invite', async () => {
    mockAuth.session = null;
    open();
    expect(screen.getByText('Ternaries come with Tern Plus')).toBeTruthy();
    expect(screen.getByText('KTW4QP')).toBeTruthy();
    expect(screen.queryByText('Join')).toBeNull();
    fireEvent.press(screen.getByText('Get Tern Plus'));
    expect(mockAuth.openSignIn).toHaveBeenCalledWith({ toSignUp: true });
    expect(await takeRememberedJoin()).toBe('KTW4QP');
  });

  it('asks only for an account from someone who bought on this phone', () => {
    mockPlus.active = true;
    mockAuth.session = null;
    open();
    fireEvent.press(screen.getByText('Make your account'));
    expect(mockAuth.openSignIn).toHaveBeenCalledWith({ toSignUp: true });
  });

  it('renews for an account whose Plus has ended', () => {
    mockAuth.session = { user: { id: 'u' } };
    open();
    fireEvent.press(screen.getByText('Renew Tern Plus'));
    expect(mockAuth.openSignIn).toHaveBeenCalledWith();
  });

  it('can be put off', async () => {
    mockAuth.session = null;
    open();
    fireEvent.press(screen.getByText('Not now'));
    // Leaves the ternary, not back to its home, which only says Plus is needed.
    expect(mockLeave).toHaveBeenCalled();
    expect(mockGoBack).not.toHaveBeenCalled();
    expect(await takeRememberedJoin()).toBeNull();
  });
});

// The link's code is the sample's, where Maya flies Mint, Sam Gold and Jo Lavender.
describe('choosing your bird on Join', () => {
  afterEach(() => jest.restoreAllMocks());

  it('greys out the birds friends already fly', async () => {
    open(createMemoryTernaryRepository());
    expect(
      await screen.findByLabelText('Mint tern, a friend flies it'),
    ).toBeTruthy();
    expect(screen.getByLabelText('Gold tern, a friend flies it')).toBeTruthy();
    expect(
      screen.getByLabelText('Lavender tern, a friend flies it'),
    ).toBeTruthy();
    expect(screen.getByLabelText('Sky tern')).toBeTruthy();
  });

  it('moves you off a bird a friend flies, to the first free one', async () => {
    // Picked at random: Mint, which Maya flies.
    jest.spyOn(Math, 'random').mockReturnValue(1 / 8);
    open(createMemoryTernaryRepository());
    await screen.findByLabelText('Mint tern, a friend flies it');
    expect(
      screen.getByLabelText('White tern').props.accessibilityState,
    ).toEqual(expect.objectContaining({ checked: true }));
  });

  it('greys out nothing for a code no ternary has', async () => {
    const repo = createMemoryTernaryRepository();
    const looksTaken = jest.spyOn(repo, 'looksTaken');
    open(repo);
    fireEvent.changeText(screen.getByLabelText('Invite code'), 'ZZZ999');
    await waitFor(() => expect(looksTaken).toHaveBeenCalledWith('ZZZ999'));
    expect(screen.queryByLabelText(/a friend flies it/)).toBeNull();
  });
});
