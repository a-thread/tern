import type { DataRepository } from '../../domain/settings/dataRepository';

/** An account whose log is copied down onto the phone before the phone's backend opens. */
export type LapsedAccount = {
  userId: string;
  account: DataRepository;
  /** In place of "Plus has ended", once the account's log is copied. */
  notice?: string;
  /** In place of the message for a copy that failed. */
  failedNotice?: string;
  /** Shows `notice` even when nothing needed copying. */
  always?: boolean;
};
