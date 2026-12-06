import { useEffect } from 'react';
import { AppState } from 'react-native';
import { reloadAppAsync } from 'expo';

import { Language } from '@shared/i18n/i18n';

/**
 * Starts Tern again when the phone's language or region changed while it was in the background. Text is
 * read once at launch, so a reload is the only way every screen switches over.
 */
export function useLanguageReload() {
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && Language.phoneChanged())
        reloadAppAsync('The phone’s language changed').catch((e) =>
          console.warn('Could not reload for the new language', e),
        );
    });
    return () => sub.remove();
  }, []);
}
