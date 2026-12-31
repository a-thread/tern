import { useEffect, useRef } from 'react';

import { announce } from '@shared/hooks/useAnnounce';

/**
 * Reads out the "added" banner when it changes on the screen in view. The search and the
 * scanner above it both show one, and what was there on opening has already been read.
 */
export function useAnnounceAddition(
  message: string | null,
  navigation: { isFocused: () => boolean },
): void {
  const last = useRef(message);
  useEffect(() => {
    if (message === last.current) return;
    last.current = message;
    if (message && navigation.isFocused()) announce(message);
  }, [message, navigation]);
}
