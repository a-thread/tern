/**
 * Whether Tern can read one kind of data from the phone's health app.
 * - `connected`: it can be read.
 * - `needs-permission`: the health app is there, but reading it hasn't been allowed yet.
 * - `unavailable`: no health app on this device or build (e.g. Expo Go).
 */
export enum HealthAccess {
  Connected = 'connected',
  NeedsPermission = 'needs-permission',
  Unavailable = 'unavailable',
}
