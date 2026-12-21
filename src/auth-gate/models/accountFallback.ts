export enum AccountFallback {
  /** The server doesn't count Plus, so the account's log is copied down and used on the phone. */
  Refused = 'refused',
  /** Plus isn't confirmed and the phone has its own log, which stays as it is. */
  Unconfirmed = 'unconfirmed',
}
