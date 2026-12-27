import React, { useState } from 'react';
import LoadingScreen from '@shared/components/LoadingScreen/LoadingScreen';

import { useAuth } from '../domain/auth/AuthContext';
import { useSubscription } from '../domain/subscription/SubscriptionContext';
import LoginScreen from './login/LoginScreen';
import CreateAccountScreen from './create-account/CreateAccountScreen';
import ForgotPasswordScreen from './forgot-password/ForgotPasswordScreen';
import PaywallScreen from './paywall/PaywallScreen';
import { t } from '@shared/i18n/i18n';

enum Screen {
  Login = 'login',
  SignUp = 'signUp',
  ForgotPassword = 'forgotPassword',
}

/**
 * The sign-in screens, opened from Settings. A plain state switch rather than a navigator:
 * the app's NavigationContainer only mounts once someone is in. Making an account is Tern
 * Plus, so without it the paywall stands in front of the sign-up form; once Plus is on
 * (bought or restored) the form shows. Signing in to an existing account stays open.
 */
export default function AuthFlow() {
  const { startOnSignUp, closeSignIn } = useAuth()!;
  const subscription = useSubscription();
  const [screen, setScreen] = useState<Screen>(
    startOnSignUp ? Screen.SignUp : Screen.Login,
  );
  const [info, setInfo] = useState<string | undefined>();
  // The email typed on one screen follows to the others (Forgot password, Create account).
  const [email, setEmail] = useState('');
  const emailProps = { email, onEmailChange: setEmail };

  const goTo = (next: Screen, message?: string) => {
    setInfo(message);
    setScreen(next);
  };

  if (screen === Screen.SignUp) {
    // Wait for the store to answer for this phone (`checkedFor` null), not the account that
    // just signed out: until then `active` can still be that account's, and a stale "yes"
    // would skip the paywall. It also means someone with Plus never sees the paywall flash by.
    // Plans are only worth waiting for when there's a paywall to show.
    if (
      subscription.checkedFor !== null ||
      (!subscription.active && !subscription.ready)
    ) {
      return <LoadingScreen />;
    }
    if (!subscription.active) {
      return (
        <PaywallScreen
          // Came straight from Settings: "Not now" goes back there.
          onBack={() => (startOnSignUp ? closeSignIn() : goTo(Screen.Login))}
        />
      );
    }
    return (
      <CreateAccountScreen
        {...emailProps}
        onBack={() => goTo(Screen.Login)}
        onCreated={() =>
          goTo(Screen.Login, t('auth.authFlow.checkYourEmailTo'))
        }
      />
    );
  }
  if (screen === Screen.ForgotPassword) {
    return (
      <ForgotPasswordScreen {...emailProps} onBack={() => goTo(Screen.Login)} />
    );
  }
  return (
    <LoginScreen
      {...emailProps}
      infoMessage={info}
      onForgotPassword={() => goTo(Screen.ForgotPassword)}
      onCreateAccount={() => goTo(Screen.SignUp)}
    />
  );
}
