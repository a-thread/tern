import { useEffect, useState } from 'react';
import { Linking } from 'react-native';
import type { NavigationContainerRefWithCurrent } from '@react-navigation/native';

import { codeFromLink } from '../domain/ternary/models/joinLink';
import type { RootStackParamList } from './types';
import { takeRememberedJoin } from '../domain/ternary/pendingJoin.repository';

type Nav = NavigationContainerRefWithCurrent<RootStackParamList>;

// The last link opened, so a remount doesn't open Join again for the same one.
let handled: string | null = null;

/**
 * Opens Join from a join link once `ready`, and again after signing up for Plus (`rememberJoin`).
 * `underHome` puts the ternary's home beneath; without Plus it's left out so Back leaves.
 */
export function useJoinLinkNavigation(
  nav: Nav,
  ready: boolean,
  underHome: boolean,
) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    Linking.getInitialURL()
      .then((first) => first && setUrl(first))
      .catch(() => {});
    const sub = Linking.addEventListener('url', (e) => setUrl(e.url));
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!ready || !nav.isReady()) return;
    const openJoin = (code: string) =>
      nav.navigate('Ternary', {
        screen: 'JoinTernary',
        params: { code },
        initial: !underHome,
      });
    let linked: string | null = null;
    if (url && url !== handled) {
      handled = url;
      linked = codeFromLink(url);
    }
    if (linked) return openJoin(linked);
    let alive = true;
    takeRememberedJoin()
      .then((kept) => alive && kept && openJoin(kept))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [ready, url, nav, underHome]);
}
