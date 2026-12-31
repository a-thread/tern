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
 * The sign-in screens, as a state switch since the NavigationContainer only mounts once
 * someone is in. Without Plus, the paywall stands in front of sign-up (not sign-in).
 */
export default function AuthFlow() {
  const { startOnSignUp, closeSignIn } = useAuth()!;
  const subscription = useSubscription();
  const [screen, setScreen] = useState<Screen>(
    startOnSignUp ? Screen.SignUp : Screen.Login,
  );
  const [info, setInfo] = useState<string | undefined>();
  const [email, setEmail] = useState('');
  const emailProps = { email, onEmailChange: setEmail };

  const goTo = (next: Screen, message?: string) => {
    setInfo(message);
    setScreen(next);
  };

  if (screen === Screen.SignUp) {
    // Wait for the store to answer for this phone (`checkedFor` null): until then `active` can be
    // the signed-out account's, which would skip the paywall. Plans only matter if it shows.
    if (
      subscription.checkedFor !== null ||
      (!subscription.active && !subscription.ready)
    ) {
      return <LoadingScreen inline />;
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
