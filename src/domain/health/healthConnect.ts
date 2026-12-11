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

/** Asks to read `recordType` if it hasn't been allowed yet, then says where that left it. */
export async function askToRead(
  hc: HealthConnect,
  recordType: string,
): Promise<HealthAccess> {
  const now = await readAccess(hc, recordType);
  if (now !== HealthAccess.NeedsPermission) return now;
  try {
    await hc.requestPermission([{ accessType: 'read', recordType }]);
  } catch (e) {
    console.warn(`Health Connect ${recordType} permission request failed`, e);
  }
  return readAccess(hc, recordType);
}
