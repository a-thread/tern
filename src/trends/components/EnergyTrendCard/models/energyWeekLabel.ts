import { t } from '@shared/i18n/i18n';
import { addDays, formatDayRange } from '@shared/utils/date';
import type { EnergyWeek } from '@/domain/food/models/energyBalance';
import { formatNumber } from '@shared/i18n/formatNumber';

/** A week on the energy chart, as a tap names it: "Jul 27 – Aug 2 · use 2,350 · logged 2,100". */
export function energyWeekLabel(week: EnergyWeek): string {
  return [
    formatDayRange(addDays(week.weekEnd, -6), week.weekEnd),
    week.burn === null
      ? null
      : t('trends.energy.weekUse', { calories: formatNumber(week.burn) }),
    week.intake === null
      ? null
      : t('trends.energy.weekLogged', {
          calories: formatNumber(week.intake),
        }),
  ]
    .filter(Boolean)
    .join(' · ');
}
