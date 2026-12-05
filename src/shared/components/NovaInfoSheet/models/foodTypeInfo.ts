import type { TierGroup } from '@/domain/food/models/tierGroups';
import { t } from '@shared/i18n/i18n';

export type FoodTypeInfo = {
  /** What puts a food in this type, in a sentence. */
  body: string;
  /** Familiar foods of this type, to make picking easier. */
  examples: string;
};

/** What each food type means, as explained wherever a food's type is shown or picked. */
export class FoodTypeInfos {
  static readonly BY_KEY: Readonly<Record<TierGroup['key'], FoodTypeInfo>> = {
    whole: {
      body: t('shared.foodTypeInfo.foodInItsNatural'),
      examples: t('shared.foodTypeInfo.freshOrFrozenFruit'),
    },
    processed: {
      body: t('shared.foodTypeInfo.wholeFoodsWithSalt'),
      examples: t('shared.foodTypeInfo.freshBakedBreadCheese'),
    },
    ultra: {
      body: t('shared.foodTypeInfo.industrialProductsUsuallyWith'),
      examples: t('shared.foodTypeInfo.softDrinksPackagedSnacks'),
    },
  };
}
