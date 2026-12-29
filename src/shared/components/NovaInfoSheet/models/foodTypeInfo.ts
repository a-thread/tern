import type { TierGroup } from '@/domain/food/models/tierGroups';
import { t } from '@shared/i18n/i18n';

export type FoodTypeInfo = {
  body: string;
  examples: string;
};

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
