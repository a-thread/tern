import { dayKey, formatShortDate } from '@shared/utils/date';
import type { SubscriptionStatus } from '@/domain/subscription/models/subscription';
import { t } from '@shared/i18n/i18n';

/** What tapping the Tern Plus row in Your data does. */
export enum PlusAction {
  /** The paywall; an account is offered from this row afterwards. */
  Subscribe = 'subscribe',
  /** Plus is bought on this phone but there's no account yet: straight to making one. */
  MakeAccount = 'makeAccount',
  /** The store's own page for the subscription: change plan, cancel. */
  Manage = 'manage',
  /** Plus has ended on this account: the paywall, to take it out again. */
  Renew = 'renew',
  /** Nothing to do here (a grant made by hand, or the store couldn't be reached). */
  None = 'none',
}

export type PlusSectionState = {
  signedIn: boolean;
  /** The store (or the server) has answered for this account. */
  known: boolean;
  /** Signed in, and both the store and the server say Plus has ended. */
  lapsed: boolean;
  status: SubscriptionStatus;
  /** Where the subscription is managed, as said mid-sentence: "Google Play". */
  store: string;
};

export type PlusSectionText = {
  /** Where the data is: on this phone, or synced to the account. */
  title: string;
  summary: string;
  /** The summary is the next step (renew, learn more), shown as a link. */
  link: boolean;
  /** A line under the group, for a synced account with something to explain. */
  footnote?: string;
  action: PlusAction;
};

class SyncPlace {
  static readonly SYNCED = t('settings.plusSummary.syncedToYourAccount');
  static readonly ON_PHONE = t('settings.plusSummary.keptOnThisPhone');
}

/** Hand-granted Plus has no end date or billing, so it just says it's included. */
export function plusSummary(state: PlusSectionState): PlusSectionText {
  const { signedIn, known, lapsed, status, store } = state;
  if (!signedIn) {
    return status.active
      ? {
          title: SyncPlace.ON_PHONE,
          summary: t('settings.plusSummary.ternPlusIsOn'),
          link: true,
          action: PlusAction.MakeAccount,
        }
      : {
          title: SyncPlace.ON_PHONE,
          summary: t('settings.plusSummary.learnAboutTernPlus'),
          link: true,
          action: PlusAction.Subscribe,
        };
  }
  if (lapsed) {
    return {
      title: SyncPlace.ON_PHONE,
      summary: t('settings.plusSummary.renewTernPlusTo'),
      link: true,
      action: PlusAction.Renew,
    };
  }
  if (!known) {
    return {
      title: SyncPlace.SYNCED,
      summary: t('settings.plusSummary.couldntCheckTernPlus'),
      link: false,
      action: PlusAction.None,
    };
  }
  if (!status.expiresAt) {
    return {
      title: SyncPlace.SYNCED,
      summary: t('settings.plusSummary.ternPlusIncludedWith'),
      link: false,
      action: PlusAction.None,
    };
  }
  const date = formatShortDate(dayKey(new Date(status.expiresAt)));
  const name = status.supporter
    ? t('settings.plusSummary.ternPlusSupporter')
    : t('settings.plusSummary.ternPlus');
  // A Supporter's thank-you is chosen where it's drawn, so this says where to find it.
  const thanks = status.supporter
    ? t('settings.plusSummary.thankYouForSupporting')
    : '';
  return {
    title: SyncPlace.SYNCED,
    summary: status.renews
      ? t('settings.plusSummary.renews', { name, date })
      : t('settings.plusSummary.untilWontRenew', { name, date }),
    link: false,
    footnote: t('settings.plusSummary.changePlanOrCancel', { thanks, store }),
    action: PlusAction.Manage,
  };
}
