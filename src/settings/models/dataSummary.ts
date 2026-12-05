import { LogHome } from './logHome';
import { t } from '@shared/i18n/i18n';

/** `home` is null for sample data, which isn't stored anywhere. */
export function dataSummary({
  home,
  canImport,
}: {
  home: LogHome | null;
  canImport: boolean;
}): string {
  const does = canImport
    ? t('settings.dataSummary.exportRestoreOrDelete')
    : t('settings.dataSummary.exportOrDelete');
  if (home === null) return does[0].toUpperCase() + does.slice(1);
  return home === LogHome.Account
    ? t('settings.dataSummary.synced', { does })
    : t('settings.dataSummary.onThisPhone', { does });
}
