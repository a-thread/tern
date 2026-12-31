import React from 'react';
import { View } from 'react-native';
import {
  act,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthApiError } from '@supabase/supabase-js';

import {
  Subscriptions,
  type SubscriptionStatus,
} from '../domain/subscription/models/subscription';
import { createMemorySubscriptionRepository } from '../domain/subscription/subscription.repository';
import { SubscriptionProvider } from '../domain/subscription/SubscriptionContext';
import AuthFlow from './AuthFlow';
import { LoadingHost } from '@shared/components/LoadingScreen/LoadingHost';

const mockAuth = {
  startOnSignUp: true,
  closeSignIn: jest.fn(),
  signIn: jest.fn(),
  signUp: jest.fn(),
  sendPasswordReset: jest.fn(),
};
jest.mock('../domain/auth/AuthContext', () => ({
  useAuth: () => mockAuth,
}));

function app(
  status: SubscriptionStatus = Subscriptions.NO_SUBSCRIPTION,
  repo = createMemorySubscriptionRepository(status),
) {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <SubscriptionProvider repo={repo} userId={null}>
        <AuthFlow />
      </SubscriptionProvider>
    </SafeAreaProvider>,
  );
}

beforeEach(() => {
  mockAuth.startOnSignUp = true;
  mockAuth.closeSignIn.mockClear();
});

describe('the email typed while signing in', () => {
  beforeEach(() => {
    mockAuth.startOnSignUp = false;
    mockAuth.sendPasswordReset.mockReset();
  });

  it('follows to Forgot password and back', async () => {
    app();
    fireEvent.changeText(
      await screen.findByLabelText('Email address'),
      'maya@demo.com',
    );
    fireEvent.press(screen.getByText('Forgot password?'));
    expect(screen.getByText('Forgot your password?')).toBeTruthy();
    expect(screen.getByLabelText('Email address').props.value).toBe(
      'maya@demo.com',
    );
    fireEvent.press(screen.getByText('Back to sign in'));
    expect(screen.getByLabelText('Email address').props.value).toBe(
      'maya@demo.com',
    );
  });

  it('shows only the error when a resend fails, not the last "check your email"', async () => {
    mockAuth.sendPasswordReset
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(
        new AuthApiError(
          'email rate limit exceeded',
          429,
          'over_email_send_rate_limit',
        ),
      );
    app();
    fireEvent.changeText(
      await screen.findByLabelText('Email address'),
      'maya@demo.com',
    );
    fireEvent.press(screen.getByText('Forgot password?'));
    await act(async () => fireEvent.press(screen.getByText('Send reset link')));
    expect(
      screen.getByText('Check your email for a password reset link.'),
    ).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByText('Send reset link')));
    expect(
      screen.getByText(
        'Too many tries. Please wait a few minutes and try again.',
      ),
    ).toBeTruthy();
    expect(screen.queryByText('email rate limit exceeded')).toBeNull();
    expect(
      screen.queryByText('Check your email for a password reset link.'),
    ).toBeNull();
  });
});

describe('AuthFlow and Tern Plus', () => {
  it('puts the paywall in front of making an account', async () => {
    app();
    expect(await screen.findByText('Tern Plus')).toBeTruthy();
    expect(
      screen.getByLabelText(
        /^Yearly, \$39\.99 a year, Save .*19\.89.* a year$/,
      ),
    ).toBeTruthy();
    // Only yearly says what it saves.
    expect(screen.getByLabelText('Monthly, $4.99 a month')).toBeTruthy();
    // Supporter says what it adds, with no badge leaning towards it.
    expect(
      screen.getByLabelText(/^Supporter, \$59\.99 a year, Everything in Plus/),
    ).toBeTruthy();
    expect(screen.queryByText("Let's get started")).toBeNull();
  });

  it('goes on to the sign-up form once a plan is bought', async () => {
    app();
    fireEvent.press(await screen.findByText('Start free trial'));
    expect(await screen.findByText("Let's get started")).toBeTruthy();
  });

  it('skips the paywall for someone who already has Plus', async () => {
    app({ active: true, renews: true, expiresAt: null });
    expect(await screen.findByText("Let's get started")).toBeTruthy();
    expect(screen.queryByText('Tern Plus')).toBeNull();
  });

  it('does not keep someone with Plus waiting for the plans', async () => {
    const status = { active: true, renews: true, expiresAt: null };
    const repo = createMemorySubscriptionRepository(status);
    repo.plans = () => new Promise(() => {});
    app(status, repo);
    expect(await screen.findByText("Let's get started")).toBeTruthy();
  });

  it('"Not now" from Settings goes back to the app', async () => {
    app();
    fireEvent.press(await screen.findByText('Not now'));
    expect(mockAuth.closeSignIn).toHaveBeenCalled();
  });

  it('leaves signing in to an existing account open', async () => {
    mockAuth.startOnSignUp = false;
    app();
    expect(await screen.findByText('Sign in')).toBeTruthy();
    expect(screen.queryByText('Tern Plus')).toBeNull();
  });

  it('never lets the account that just signed out carry its Plus into a new sign-up', async () => {
    // Signed in with Plus granted by the server, then signed out: the store's answer for
    // the phone comes back only after "Create account" has been tapped.
    const repo = createMemorySubscriptionRepository();
    let answer: (status: SubscriptionStatus) => void = () => {};
    const tree = (userId: string | null, flow: boolean) => (
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 390, height: 844 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <SubscriptionProvider
          repo={repo}
          userId={userId}
          serverGrant={async () => true}
        >
          {flow ? <AuthFlow /> : null}
        </SubscriptionProvider>
      </SafeAreaProvider>
    );
    const ui = render(tree('tester', false));
    await act(async () => {});
    repo.identify = (userId) =>
      userId
        ? Promise.resolve(Subscriptions.NO_SUBSCRIPTION)
        : new Promise((r) => (answer = r));
    ui.rerender(tree(null, true));
    await act(async () => {});
    expect(screen.queryByText("Let's get started")).toBeNull();
    await act(async () => answer(Subscriptions.NO_SUBSCRIPTION));
    expect(await screen.findByText('Tern Plus')).toBeTruthy();
    expect(screen.queryByText("Let's get started")).toBeNull();
  });
});

// The sign-in screens can sit in a modal, which would cover a scene the host drew.
describe('the wait for the store', () => {
  it('draws its own loading scene, inside the sign-in screens', async () => {
    const repo = createMemorySubscriptionRepository(
      Subscriptions.NO_SUBSCRIPTION,
    );
    repo.identify = () => new Promise(() => {});
    render(
      <LoadingHost>
        <View testID='sign-in'>
          <SubscriptionProvider repo={repo} userId={null}>
            <AuthFlow />
          </SubscriptionProvider>
        </View>
      </LoadingHost>,
    );
    await act(async () => {});
    expect(
      within(screen.getByTestId('sign-in')).getByRole('progressbar'),
    ).toBeTruthy();
  });
});
