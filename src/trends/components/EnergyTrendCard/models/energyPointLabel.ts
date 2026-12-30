import { t } from '@shared/i18n/i18n';
import { formatShortDate } from '@shared/utils/date';
import { formatNumber } from '@shared/i18n/formatNumber';
import type { EnergyPoint } from '@/domain/food/models/energyBalance';

export function energyPointLabel({ day, burn }: EnergyPoint): string {
  const date = formatShortDate(day);
  if (burn === null) return date;
  return [
    date,
    t('trends.energy.pointUse', { calories: formatNumber(burn.kcal) }),
    t('trends.energy.pointLogged', {
      calories: formatNumber(burn.meanIntake),
    }),
  ].join(' · ');
}
