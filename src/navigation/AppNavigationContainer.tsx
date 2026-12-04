import React, { useMemo, useState } from 'react';
import {
  DefaultTheme,
  NavigationContainer,
  useNavigationContainerRef,
} from '@react-navigation/native';

import { darkColors } from '@shared/theme/palette';
import { useTheme } from '@shared/theme/useTheme';
import { useSettings } from '../domain/settings/SettingsContext';
import { useTernary } from '../domain/ternary/TernaryContext';
import { lastNavigation, rememberNavigation } from './navigationMemory';
import type { RootStackParamList } from './types';
import { useNotificationNavigation } from './useNotificationNavigation';
import { useJoinLinkNavigation } from './useJoinLinkNavigation';

/** The navigator's own backgrounds and lines, behind every screen. */
function useNavTheme() {
  const { colors } = useTheme();
  return useMemo(
    () => ({
      ...DefaultTheme,
      dark: colors === darkColors,
      colors: {
        ...DefaultTheme.colors,
        background: colors.paper,
        card: colors.card,
        border: colors.border,
        text: colors.ink,
      },
    }),
    [colors],
  );
}

/** Restores the place after a remount, except while the wizard is pending (it'd be skipped). */
export function AppNavigationContainer({
  children,
}: {
  children: React.ReactNode;
}) {
  const navTheme = useNavTheme();
  const { settings } = useSettings();
  const { available: ternaryAvailable } = useTernary();
  const nav = useNavigationContainerRef<RootStackParamList>();
  const [mounted, setMounted] = useState(false);
  useNotificationNavigation(nav, mounted && settings.onboarding.wizardDone);
  useJoinLinkNavigation(
    nav,
    mounted && settings.onboarding.wizardDone,
    ternaryAvailable,
  );
  return (
    <NavigationContainer
      ref={nav}
      theme={navTheme}
      initialState={
        settings.onboarding.wizardDone ? lastNavigation() : undefined
      }
      onReady={() => setMounted(true)}
      onStateChange={rememberNavigation}
    >
      {children}
    </NavigationContainer>
  );
}
