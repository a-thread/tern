import { t } from '@shared/i18n/i18n';

/** Several per slot so the words vary day to day (`variantFor` rotates them). */
export type ReminderText = { title: string; body: string };

export class MealMessages {
  static readonly LUNCH_MESSAGES: readonly ReminderText[] = [
    {
      title: t('domain.mealMessages.lunch'),
      body: t('domain.mealMessages.wheneverYoureReadyLog'),
    },
    {
      title: t('domain.mealMessages.lunchTime'),
      body: t('domain.mealMessages.hadSomethingToEat'),
    },
    {
      title: t('domain.mealMessages.lunch'),
      body: t('domain.mealMessages.whatDidLunchLook'),
    },
    {
      title: t('domain.mealMessages.lunch'),
      body: t('domain.mealMessages.takeYourTimeAdd'),
    },
    {
      title: t('domain.mealMessages.midday'),
      body: t('domain.mealMessages.aLittleNoteAbout'),
    },
    {
      title: t('domain.mealMessages.lunchBreak'),
      body: t('domain.mealMessages.enjoyYourLunchYou'),
    },
    {
      title: t('domain.mealMessages.noonIsh'),
      body: t('domain.mealMessages.whatsOnThePlate'),
    },
    {
      title: t('domain.mealMessages.lunch'),
      body: t('domain.mealMessages.ifYouveEatenTheres'),
    },
  ];
  static readonly DINNER_MESSAGES: readonly ReminderText[] = [
    {
      title: t('domain.mealMessages.dinner'),
      body: t('domain.mealMessages.wheneverYoureReadyAdd'),
    },
    {
      title: t('domain.mealMessages.dinnerTime'),
      body: t('domain.mealMessages.hadDinnerYouCan'),
    },
    {
      title: t('domain.mealMessages.dinner'),
      body: t('domain.mealMessages.whatDidDinnerLook'),
    },
    {
      title: t('domain.mealMessages.dinner'),
      body: t('domain.mealMessages.enjoyYourMealYou'),
    },
    {
      title: t('domain.mealMessages.windingDown'),
      body: t('domain.mealMessages.aLittleNoteAbout2'),
    },
    {
      title: t('domain.mealMessages.dinner'),
      body: t('domain.mealMessages.noRushAddIt'),
    },
    {
      title: t('domain.mealMessages.thisEvening'),
      body: t('domain.mealMessages.anythingFromTonightYoud'),
    },
    {
      title: t('domain.mealMessages.supper'),
      body: t('domain.mealMessages.hopeDinnerWasA'),
    },
  ];
  /** For someone who doesn't track food: a kind nudge, never a "should". */
  static readonly EAT_MIDDAY_MESSAGES: readonly ReminderText[] = [
    {
      title: t('domain.mealMessages.timeToEat'),
      body: t('domain.mealMessages.aLittleSomethingNow'),
    },
    {
      title: t('domain.mealMessages.lunch'),
      body: t('domain.mealMessages.haveYouHadA'),
    },
    {
      title: t('domain.mealMessages.midday'),
      body: t('domain.mealMessages.aGoodMomentFor'),
    },
    {
      title: t('domain.mealMessages.aGentleNudge'),
      body: t('domain.mealMessages.somethingToEatWould'),
    },
    {
      title: t('domain.mealMessages.lunchTime'),
      body: t('domain.mealMessages.takeALittleBreak'),
    },
    {
      title: t('domain.mealMessages.midday'),
      body: t('domain.mealMessages.lunchWheneverYouCan'),
    },
  ];
  static readonly EAT_EVENING_MESSAGES: readonly ReminderText[] = [
    {
      title: t('domain.mealMessages.dinner'),
      body: t('domain.mealMessages.timeForSomethingTo'),
    },
    {
      title: t('domain.mealMessages.beforeBed'),
      body: t('domain.mealMessages.haveYouEatenTonight'),
    },
    {
      title: t('domain.mealMessages.thisEvening'),
      body: t('domain.mealMessages.aGoodMomentFor2'),
    },
    {
      title: t('domain.mealMessages.aGentleNudge'),
      body: t('domain.mealMessages.somethingToEatNow'),
    },
    {
      title: t('domain.mealMessages.supper'),
      body: t('domain.mealMessages.dinnerOrEvenA'),
    },
    {
      title: t('domain.mealMessages.evening'),
      body: t('domain.mealMessages.haveSomethingToEat'),
    },
  ];
}

/** Which message to use on a given day. Consecutive days always differ. */
export function variantFor<T>(variants: readonly T[], dayNumber: number): T {
  const n = variants.length;
  return variants[((dayNumber % n) + n) % n];
}

/** Whole days since 1970 for a local date (DST-safe), used to rotate messages. */
export function dayNumber(d: Date): number {
  return Math.floor(
    Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000,
  );
}
