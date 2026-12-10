import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';
import { FiberMinimumSource } from '@/domain/settings/models/fiberMinimum';

export enum IntakeInfoKind {
  Calories = 'calories',
  Macros = 'macros',
}

export type IntakeInfoCopy = {
  title: string;
  lead: string;
  points: string[];
  action?: string;
};

/** The macro split in whole percents, as the card's targets were set. */
export type MacroSplit = { protein: number; carbs: number; fat: number };

/** Fiber's minimum and where it comes from, while fiber is shown. */
export type FiberInfo = { minimum: number; source: FiberMinimumSource };

function fiberPoint({ minimum, source }: FiberInfo) {
  const grams = formatNumber(minimum);
  switch (source) {
    case FiberMinimumSource.CalorieTarget:
      return t('shared.intakeInfoCopy.fiberFromCalories', { grams });
    case FiberMinimumSource.Guideline:
      return t('shared.intakeInfoCopy.fiberFromGuideline', { grams });
    case FiberMinimumSource.ByHand:
      return t('shared.intakeInfoCopy.fiberByHand', { grams });
  }
}

/** The card shows only names and amounts, so the macros note carries the rest: minimums, the split, and fiber. */
export function intakeInfoCopy(
  kind: IntakeInfoKind,
  {
    proteinAsMinimum,
    split = null,
    fiber = null,
  }: {
    proteinAsMinimum: boolean;
    split?: MacroSplit | null;
    fiber?: FiberInfo | null;
  },
): IntakeInfoCopy {
  if (kind === IntakeInfoKind.Calories)
    return {
      title: t('shared.intakeInfoCopy.aboutYourTargetZone'),
      lead: t('shared.intakeInfoCopy.aRangeToLand'),
      points: [
        t('shared.intakeInfoCopy.theZoneStartsAround'),
        t('shared.intakeInfoCopy.beingBelowOrAbove'),
      ],
      action: t('shared.intakeInfoCopy.changeTheZone'),
    };
  return {
    title: t('shared.intakeInfoCopy.aboutYourMacroTargets'),
    lead: t('shared.intakeInfoCopy.targetsAreAReference'),
    points: [
      proteinAsMinimum
        ? t('shared.intakeInfoCopy.proteinIsAMinimum')
        : t('shared.intakeInfoCopy.proteinCarbsAndFat'),
      ...(split
        ? [
            t('shared.intakeInfoCopy.yourSplit', {
              protein: formatNumber(split.protein),
              carbs: formatNumber(split.carbs),
              fat: formatNumber(split.fat),
            }),
          ]
        : []),
      ...(fiber
        ? [fiberPoint(fiber), t('shared.intakeInfoCopy.manyFoodsDontListFiber')]
        : []),
    ],
    action: t('shared.intakeInfoCopy.changeYourTargets'),
  };
}
