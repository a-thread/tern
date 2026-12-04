import type { InitialState, NavigationState } from '@react-navigation/native';

/** Renewing Plus or restoring a backup remounts the app, so this returns it where it was. Launches and sign-ins start on Today. */
let last: NavigationState | undefined;

export function rememberNavigation(state: NavigationState | undefined) {
  last = state;
}

export function lastNavigation(): InitialState | undefined {
  return last;
}
