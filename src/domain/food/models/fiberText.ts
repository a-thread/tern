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

/** "12 / 25 g" against a daily minimum, with the same "+" and "–" as `fiberText`. */
export function fiberOfMinimum(
  total: { grams: number; complete: boolean },
  minimum: number,
) {
  const rounded = Math.round(total.grams);
  const grams = formatNumber(rounded);
  const min = formatNumber(minimum);
  if (total.complete)
    return t('domain.fiber.ofMinimum', { grams, minimum: min });
  return rounded > 0
    ? t('domain.fiber.atLeastOfMinimum', { grams, minimum: min })
    : t('domain.fiber.unknownOfMinimum', { minimum: min });
}

/** How much of the minimum is reached, "21%", with "+" when some foods had no figure; null when none did. */
export function fiberPercentOfMinimum(
  total: { grams: number; complete: boolean },
  minimum: number,
): string | null {
  if (!total.complete && Math.round(total.grams) === 0) return null;
  const percent = formatNumber(Math.round((total.grams / minimum) * 100));
  return total.complete
    ? t('domain.fiber.percent', { percent })
    : t('domain.fiber.percentAtLeast', { percent });
}
