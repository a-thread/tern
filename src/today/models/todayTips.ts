import { Tip } from '../../domain/settings/models/onboarding';
import { t } from '@shared/i18n/i18n';

/** What each tip on Today says: a bold opening, then the rest. */
export function todayTipText(
  tip: Tip,
  restDays: number,
): { lead: string; rest: string } {
  switch (tip) {
    case Tip.RestDay:
      return {
        lead: t('today.todayTips.restDaysKeepYour'),
        rest: t('today.todayTips.youGetAWeek', { restDays }),
      };
    case Tip.Settings:
      return {
        lead: t('today.todayTips.settingsAreHere'),
        rest: t('today.todayTips.changeYourGoalsWhat'),
      };
    case Tip.TabToday:
      return {
        lead: t('today.todayTips.todayIsHome'),
        rest: t('today.todayTips.yourStepsWhatsLeft'),
      };
    case Tip.TabFood:
      return {
        lead: t('today.todayTips.foodIsYourLog'),
        rest: t('today.todayTips.addMealsAndSnacks'),
      };
    case Tip.TabTrends:
      return {
        lead: t('today.todayTips.trendsShowsPatterns'),
        rest: t('today.todayTips.whateverYouAreTracking'),
      };
    case Tip.TabJourney:
      return {
        lead: t('today.todayTips.journeyIsYourMigration'),
        rest: t('today.todayTips.waypointsFlyYourTern'),
      };
    case Tip.Waypoints:
      return {
        lead: t('today.todayTips.waypointsAreForShowing'),
        rest: t('today.todayTips.youEarnThemFor'),
      };
    default:
      return {
        lead: t('today.todayTips.tapADayTo'),
        rest: t('today.todayTips.yesterdayCanStillBe'),
      };
  }
}
