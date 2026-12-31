import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { enableFreeze } from 'react-native-screens';
import { StatusBar } from 'expo-status-bar';
import LoadingScreen from '@shared/components/LoadingScreen/LoadingScreen';
import { LoadingHost } from '@shared/components/LoadingScreen/LoadingHost';

import {
  useFonts,
  Fraunces_500Medium,
  Fraunces_600SemiBold,
  Fraunces_600SemiBold_Italic,
} from '@expo-google-fonts/fraunces';
import { Caveat_600SemiBold } from '@expo-google-fonts/caveat';
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
} from '@expo-google-fonts/manrope';

import { AppProviders } from '@/AppProviders';
import RootNavigator from '@/navigation/RootNavigator';
import { AppNavigationContainer } from '@/navigation/AppNavigationContainer';
import AuthGate from '@/AuthGate';
import { SideInsets } from '@/SideInsets';
import { ToastProvider } from '@shared/state/ToastContext';
import { WindowOrigin } from '@shared/state/WindowOriginContext';
import CrashBoundary from '@/crash/components/CrashBoundary/CrashBoundary';
import { installFatalHandler } from '@/crash/fatalErrors';
import { startCrashReporting } from '@/crash/crashReporting';
import { useLanguageReload } from '@/useLanguageReload';
import { useFirstLaunchUpdate } from '@/useFirstLaunchUpdate';

enableFreeze(true);
// Order matters: see startCrashReporting.
startCrashReporting();
installFatalHandler();

export default function App() {
  useLanguageReload();
  const updated = useFirstLaunchUpdate();
  const [loaded] = useFonts({
    Fraunces_500Medium,
    Fraunces_600SemiBold,
    // Postcards: the "Greetings from" lettering and the handwritten message.
    Fraunces_600SemiBold_Italic,
    Caveat_600SemiBold,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });

  return (
    // Outermost: it draws nothing until measured, which mid-startup would restart the loading scene.
    <SafeAreaProvider>
      <LoadingHost>
        {!loaded || !updated ? (
          <LoadingScreen />
        ) : (
          <>
            <StatusBar style='auto' />
            <WindowOrigin>
              <SideInsets>
                <CrashBoundary>
                  <ToastProvider>
                    <AuthGate>
                      <AppProviders>
                        <AppNavigationContainer>
                          <RootNavigator />
                        </AppNavigationContainer>
                      </AppProviders>
                    </AuthGate>
                  </ToastProvider>
                </CrashBoundary>
              </SideInsets>
            </WindowOrigin>
          </>
        )}
      </LoadingHost>
    </SafeAreaProvider>
  );
}
