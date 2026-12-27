import React, { useEffect, useRef } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { useAuth } from '@/domain/auth/AuthContext';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useSubscription } from '@/domain/subscription/SubscriptionContext';
import type { RootStackParamList } from '@/navigation/types';
import PaywallScreen from '../PaywallScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'Plus'>;

/** The paywall as a route, for whatever in the app is tapped that needs Tern Plus. */
export default function PlusScreen({ navigation, route }: Props) {
  const { active } = useSubscription();
  const { settings, updateSettings } = useSettings();
  const auth = useAuth();
  const showTarget = route.params?.showTarget;
  const done = useRef(false);

  useEffect(() => {
    if (!active || done.current) return;
    done.current = true;
    if (showTarget) {
      // A target that was already on keeps the aim picked for it.
      if (!settings.adaptTarget) {
        updateSettings({ adaptTarget: true, askAim: true });
      }
      // Back to Targets where it was opened from there, rather than a second copy.
      navigation.popTo('Settings', { screen: 'Targets' });
      return;
    }
    navigation.goBack();
  }, [active, showTarget, settings.adaptTarget, updateSettings, navigation]);

  return (
    <PaywallScreen
      onBack={() => navigation.goBack()}
      onSignIn={auth && !auth.session ? () => auth.openSignIn() : undefined}
      calorieTarget={
        // Whoever tapped the target is told about it, hidden counts or not.
        showTarget ||
        (settings.trackFood &&
          settings.trackCalories &&
          settings.showCalories &&
          settings.trackWeight)
      }
    />
  );
}
