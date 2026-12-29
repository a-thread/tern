/**
 * Whether the health app can be read. `not-installed` (Android 13 and earlier) and `needs-update`
 * are about Health Connect; `unavailable` has nothing to install.
 */
export enum HealthAppState {
  Ready = 'ready',
  NotInstalled = 'not-installed',
  NeedsUpdate = 'needs-update',
  Unavailable = 'unavailable',
}
