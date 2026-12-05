import { t } from '@shared/i18n/i18n';

/** Mentions the tip jar only when the store offers tips. */
export function aboutSummary(hasTips: boolean): string {
  return hasTips
    ? t('settings.aboutSummary.whyTernExistsAnd')
    : t('settings.aboutSummary.whyTernExists');
}
