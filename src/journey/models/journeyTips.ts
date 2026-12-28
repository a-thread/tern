import { Tip } from '../../domain/settings/models/onboarding';
import { t } from '@shared/i18n/i18n';

/** What each tip on Journey says: a bold opening, then the rest. */
export function journeyTipText(tip: Tip): { lead: string; rest: string } {
  switch (tip) {
    case Tip.MapZoom:
      return {
        lead: t('journey.journeyTips.seeTheWholeRoute'),
        rest: t('journey.journeyTips.tapHereOrDouble'),
      };
    case Tip.MapView:
      return {
        lead: t('journey.journeyTips.flatMapOrGlobe'),
        rest: t('journey.journeyTips.switchHowTheAtlantic'),
      };
    default:
      return {
        lead: t('journey.journeyTips.tapAStopTo'),
        rest: t('journey.journeyTips.itsNameShowsOn'),
      };
  }
}
