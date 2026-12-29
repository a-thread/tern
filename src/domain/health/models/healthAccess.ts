/**
 * Whether Tern can read one kind of health-app data. `needs-permission`: the app is there
 * but reading isn't allowed yet. `unavailable`: no health app (e.g. Expo Go).
 */
export enum HealthAccess {
  Connected = 'connected',
  NeedsPermission = 'needs-permission',
  Unavailable = 'unavailable',
}
