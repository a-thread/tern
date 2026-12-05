import type { Fish } from '@/domain/ternary/models/ternary';
import { t } from '@shared/i18n/i18n';

export type FishFrom = { fromId: string; fromName: string; ids: string[] };

/** One entry per friend, in the order their newest fish arrived. */
export function fishBySender(fish: readonly Fish[]): FishFrom[] {
  const bySender = new Map<string, FishFrom>();
  for (const f of fish) {
    const seen = bySender.get(f.fromId);
    if (seen) seen.ids.push(f.id);
    else
      bySender.set(f.fromId, {
        fromId: f.fromId,
        fromName: f.fromName,
        ids: [f.id],
      });
  }
  return [...bySender.values()];
}

export const fishFromTitle = ({
  fromName,
  ids,
}: Pick<FishFrom, 'fromName' | 'ids'>) =>
  ids.length === 1
    ? t('journey.fishBySender.broughtYouAFish', { fromName })
    : t('journey.fishBySender.broughtYouFish', {
        fromName,
        fish: ids.length,
      });
