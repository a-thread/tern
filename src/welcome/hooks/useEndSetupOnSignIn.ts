import { useEffect } from 'react';
import { useAuth } from '../../domain/auth/AuthContext';
import { useSettings } from '../../domain/settings/SettingsContext';
import { useFinishSetup } from './useFinishSetup';

/**
 * Signing in during setup skips the tips and getting-started card; the account has its own settings.
 */
export function useEndSetupOnSignIn() {
  const signedIn = Boolean(useAuth()?.session);
  const { ready } = useSettings();
  const finish = useFinishSetup();
  useEffect(() => {
    // Once the account's settings are in, so finishing never writes over them.
    if (signedIn && ready) finish(false, true);
  }, [signedIn, ready, finish]);
}
