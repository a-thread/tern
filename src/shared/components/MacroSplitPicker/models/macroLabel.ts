import type { MacroKey } from '@/domain/food/models/macroSplit';
import { t } from '@shared/i18n/i18n';

export const MACRO_LABEL: Record<MacroKey, string> = {
  protein: t('shared.macroLabel.protein'),
  carbs: t('shared.macroLabel.carbs'),
  fat: t('shared.macroLabel.fat'),
};
