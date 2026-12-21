import React, { useEffect } from 'react';

import { useSubscription } from '@/domain/subscription/SubscriptionContext';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import PaywallScreen from './PaywallScreen';

/** The paywall as a route, for whatever in the app is tapped that needs Tern Plus. */
export default function PlusScreen() {
  const navigation = useRootNavigation();
  const { active } = useSubscription();

  useEffect(() => {
    if (active) navigation.goBack();
  }, [active, navigation]);

  return <PaywallScreen onBack={() => navigation.goBack()} />;
}
