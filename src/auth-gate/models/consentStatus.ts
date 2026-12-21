export enum ConsentStatus {
  Checking = 'checking',
  Needed = 'needed',
  Given = 'given',
  /** Said no or withdrew, so the account's log is copied down and used on the phone. */
  Declined = 'declined',
}
