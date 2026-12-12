import { useCallback, useMemo, useState } from 'react';
import { Platform } from 'react-native';

import { useLoader } from '@shared/hooks/useLoader';
import { useHealthRefresh } from '@shared/hooks/useHealthRefresh';
import { HealthAccess } from '../../health/models/healthAccess';
import type { SleepReader } from '../sleepReader';
import { SleepSource, type SleepNight } from '../models/sleepNight';
import { nightsFromSamples } from '../models/nightsFromSamples';
import type { SleepSample } from '../models/sleepSample';

/** The health app's nights from `from` to `today`, with its permission, kept fresh. */
export function useReadNights(
  reader: SleepReader | null | undefined,
  on: boolean,
  from: string,
  today: string,
) {
  const readSleep = on && !!reader;

  const [access, setAccess] = useState(HealthAccess.Unavailable);
  const { reload: reloadAccess } = useLoader(
    useCallback(
      async () => (reader ? reader.status() : HealthAccess.Unavailable),
      [reader],
    ),
    setAccess,
    'Could not check sleep access',
  );

  /** Undefined until a read that's wanted has come back. */
  const [samples, setSamples] = useState<SleepSample[]>();
  const [readError, setReadError] = useState<string | null>(null);
  const { ready, reload: reloadRead } = useLoader(
    useCallback(async () => {
      if (!readSleep || !reader) return undefined;
      try {
        const read = await reader.getRange(from, today);
        setReadError(null);
        return read;
      } catch (e) {
        // useLoader only logs; keep the reason so Health data can show why nothing came back.
        setReadError(e instanceof Error ? e.message : String(e));
        throw e;
      }
    }, [readSleep, reader, from, today]),
    setSamples,
    'Could not read sleep',
  );

  const forget = useCallback(() => reader?.forget?.(), [reader]);
  useHealthRefresh(reloadAccess, !!reader);
  useHealthRefresh(reloadRead, readSleep, forget);

  const source =
    Platform.OS === 'ios' ? SleepSource.HealthKit : SleepSource.HealthConnect;
  const nights = useMemo<Record<string, SleepNight>>(
    () => (readSleep ? nightsFromSamples(samples ?? [], source) : {}),
    [readSleep, samples, source],
  );

  const connect = useCallback(async () => {
    if (!reader) return false;
    const now = await reader.connect();
    setAccess(now);
    const ok = now === HealthAccess.Connected;
    if (ok) await reloadRead();
    return ok;
  }, [reader, reloadRead]);

  const sync = useCallback(async () => {
    forget();
    await reloadAccess();
    return (await reloadRead()) !== null;
  }, [forget, reloadAccess, reloadRead]);

  return {
    ready,
    /** `ready` can come before the setting to read has loaded; this waits for a read that's wanted. */
    settled:
      ready && (!readSleep || samples !== undefined || readError !== null),
    access,
    nights,
    readSleep,
    readError,
    connect,
    sync,
  };
}
