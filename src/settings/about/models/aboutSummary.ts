import { t } from '@shared/i18n/i18n';

export function aboutSummary(hasTips: boolean): string {
  return hasTips
    ? t('settings.aboutSummary.whyTernExistsAnd')
    : t('settings.aboutSummary.whyTernExists');
}
