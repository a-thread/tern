import { Platform } from 'react-native';

import { healthEnabled } from './healthEnabled';
import { HealthAccess } from './models/healthAccess';

/** `react-native-health-connect`, loaded only where it can run. */
export type HealthConnect = any;

/** Null off Android, with the flag off (EXPO_PUBLIC_HEALTH=1), or without the package. */
export function loadHealthConnect(): HealthConnect | null {
  // Metro fails on a missing package's require even inside try/catch, so never reach it unasked.
  if (Platform.OS !== 'android' || !healthEnabled()) return null;
  let hc: HealthConnect;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    hc = require('react-native-health-connect');
  } catch {
    return null;
  }
  return typeof hc?.getSdkStatus === 'function' ? hc : null;
}

/** Whether Tern may read `recordType` ("Steps", "SleepSession"…). */
export async function readAccess(
  hc: HealthConnect,
  recordType: string,
): Promise<HealthAccess> {
  try {
    if ((await hc.getSdkStatus()) !== hc.SdkAvailabilityStatus.SDK_AVAILABLE)
      return HealthAccess.Unavailable;
    await hc.initialize();
    const granted: { accessType: string; recordType: string }[] =
      await hc.getGrantedPermissions();
    return granted.some(
      (p) => p.recordType === recordType && p.accessType === 'read',
    )
      ? HealthAccess.Connected
      : HealthAccess.NeedsPermission;
  } catch (e) {
    console.warn(`Health Connect ${recordType} permission check failed`, e);
    return HealthAccess.Unavailable;
  }
}

/** Without this, Health Connect only returns the 30 days before Tern was first allowed. */
const READ_HISTORY = {
  accessType: 'read',
  recordType: 'ReadHealthDataHistory',
};

/**
 * Ask for read access to whichever of `recordTypes` is missing, and history, in one request:
 * each request is its own run of permission screens. Older SDKs refuse the history permission.
 */
export async function askToReadAll(
  hc: HealthConnect,
  recordTypes: string[],
): Promise<HealthAccess[]> {
  const check = () => Promise.all(recordTypes.map((t) => readAccess(hc, t)));
  const now = await check();
  const missing = recordTypes
    .filter((_, i) => now[i] === HealthAccess.NeedsPermission)
    .map((recordType) => ({ accessType: 'read', recordType }));
  if (!missing.length) return now;
  try {
    await hc.requestPermission([...missing, READ_HISTORY]);
  } catch {
    try {
      await hc.requestPermission(missing);
    } catch (e) {
      console.warn('Health Connect permission request failed', e);
    }
  }
  return check();
}

export async function askToRead(
  hc: HealthConnect,
  recordType: string,
): Promise<HealthAccess> {
  return (await askToReadAll(hc, [recordType]))[0];
}
