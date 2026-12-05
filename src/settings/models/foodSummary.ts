import type { AppSettings } from '../../domain/settings/models/appSettings';
import { percentsFromMacros } from '../../domain/food/models/macroSplit';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

/** "2,100 cal · 30 / 40 / 30" (P/C/F), "Calories off", or "Off". */
export function foodSummary(s: AppSettings): string {
  // Food off still has its reminders to eat on this page, so say when they're on.
  if (!s.trackFood)
    return s.reminders.eat.on
      ? t('settings.foodSummary.remindersToEat')
      : t('settings.foodSummary.off');
  const split = percentsFromMacros(s.macroTargets);
  const macros = `${split.protein} / ${split.carbs} / ${split.fat}`;
  const calories = t('settings.foodSummary.cal', {
    calorieTarget: formatNumber(s.calorieTarget),
  });
  if (s.trackCalories && s.trackMacros) return `${calories} · ${macros}`;
  if (s.trackCalories) return calories;
  if (s.trackMacros) return t('settings.foodSummary.macros', { macros });
  return t('settings.foodSummary.caloriesOff');
}
