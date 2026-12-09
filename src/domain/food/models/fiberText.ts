import { t } from '@shared/i18n/i18n';

/** "12g"; "12g+" when some foods had no figure, so the total is a floor; "–" when none did. */
export function fiberText(total: { grams: number; complete: boolean }) {
  const grams = Math.round(total.grams);
  if (total.complete) return t('domain.fiber.grams', { grams });
  return grams > 0
    ? t('domain.fiber.atLeast', { grams })
    : t('domain.fiber.unknown');
}

/** "12 / 25 g" against a daily minimum, with the same "+" and "–" as `fiberText`. */
export function fiberOfMinimum(
  total: { grams: number; complete: boolean },
  minimum: number,
) {
  const grams = Math.round(total.grams);
  if (total.complete) return t('domain.fiber.ofMinimum', { grams, minimum });
  return grams > 0
    ? t('domain.fiber.atLeastOfMinimum', { grams, minimum })
    : t('domain.fiber.unknownOfMinimum', { minimum });
}
