import type { Tier } from '@/domain/food/models/foodEntry';
import { FoodSource } from '@/domain/food/models/foodSource';
import { t } from '@shared/i18n/i18n';

/** Null means no note. `source` is unset for your own foods. */
export function tierSuggestionNote(
  suggested: Tier | null | undefined,
  source: FoodSource | undefined,
): string | null {
  if (!suggested)
    return source ? t('food.tierSuggestionNote.noProcessingDataFor') : null;
  if (source === FoodSource.Off)
    return t('food.tierSuggestionNote.suggestedFromOpenFood', { suggested });
  if (source === FoodSource.Common)
    return t('food.tierSuggestionNote.suggestedForThisKind', { suggested });
  return t('food.tierSuggestionNote.theTypeYouChose');
}
