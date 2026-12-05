import { t } from '@shared/i18n/i18n';
import { listText } from '@shared/i18n/listText';

/** Names only the bar settings that exist for what's tracked, and only while bars are on. */
export function intakeBarsNote({
  trackCalories,
  trackMacros,
  showIntakeBars,
}: {
  trackCalories: boolean;
  trackMacros: boolean;
  showIntakeBars: boolean;
}): string {
  const plain = t('settings.intakeBarsNote.barsNeverTurnRed');
  if (!showIntakeBars) return plain;
  const parts = [
    ...(trackCalories ? [t('settings.intakeBarsNote.calorieZone')] : []),
    ...(trackMacros ? [t('settings.intakeBarsNote.proteinMinimum')] : []),
  ];
  if (!parts.length) return plain;
  return t('settings.intakeBarsNote.setYourUnderSettings', {
    plain,
    join: listText(parts, 'and'),
  });
}
