import { useEffect, useState } from 'react';
import * as Updates from 'expo-updates';

import { openLocalDb } from '@shared/backend/localDb.expo';
import { isSetupPending } from './BackendContext';

export class FirstLaunch {
  /** Affordable because only a phone still to be set up waits. */
  static readonly WAIT_MS = 5000;
}

/**
 * A fresh install runs the store build's code, which may be older than the latest update, so
 * a phone still to be set up fetches it and restarts first. False while that is going on.
 */
export function useFirstLaunchUpdate(): boolean {
  const [ready, setReady] = useState(
    () => !Updates.isEnabled || !Updates.isEmbeddedLaunch,
  );

  useEffect(() => {
    if (ready) return;
    let waiting = true;
    const carryOn = () => {
      waiting = false;
      setReady(true);
    };
    let timer = setTimeout(carryOn, FirstLaunch.WAIT_MS);

    const update = async () => {
      if (!(await isSetupPending(await openLocalDb()))) return carryOn();
      const { isAvailable } = await Updates.checkForUpdateAsync();
      if (!isAvailable) return carryOn();
      await Updates.fetchUpdateAsync();
      // Never restart once the app is showing; a late download runs from the next launch.
      if (!waiting) return;
      // A fresh wait, so setup can't flash up mid-restart, nor the app hang if none comes.
      clearTimeout(timer);
      timer = setTimeout(carryOn, FirstLaunch.WAIT_MS);
      await Updates.reloadAsync();
    };
    update().catch((e) => {
      console.warn('Could not update on first launch', e);
      carryOn();
    });

    return () => {
      waiting = false;
      clearTimeout(timer);
    };
  }, [ready]);

  return ready;
}
