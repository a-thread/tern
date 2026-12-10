import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

/** "12g"; "12g+" when some foods had no figure, so the total is a floor; "–" when none did. */
export function fiberText(total: { grams: number; complete: boolean }) {
  const rounded = Math.round(total.grams);
  const grams = formatNumber(rounded);
  if (total.complete) return t('domain.fiber.grams', { grams });
  return rounded > 0
    ? t('domain.fiber.atLeast', { grams })
    : t('domain.fiber.unknown');
}

/** The grams alone, for beside a target: "12", "12+" when some foods had no figure, "–" when none did. */
export function fiberAmount(total: { grams: number; complete: boolean }) {
  const rounded = Math.round(total.grams);
  const grams = formatNumber(rounded);
  if (total.complete) return grams;
  return rounded > 0
    ? t('domain.fiber.amountAtLeast', { grams })
    : t('domain.fiber.unknown');
}
