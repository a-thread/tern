import { TipResult } from '@/domain/subscription/models/subscription';
import { t } from '@shared/i18n/i18n';

/** What the card says after a tip, or null when the person backed out. */
export function tipThanks(result: TipResult, fish: string): string | null {
  switch (result) {
    case TipResult.Paid:
      return t('settings.tipThanks.thankYouForThe', { fish });
    case TipResult.Pending:
      return t('settings.tipThanks.thankYouYourTip');
    case TipResult.Cancelled:
      return null;
  }
}
