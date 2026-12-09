import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';
import {
  FiberMinimum,
  FiberMinimumSource,
} from '@/domain/settings/models/fiberMinimum';

export enum IntakeInfoKind {
  Calories = 'calories',
  Macros = 'macros',
  Fiber = 'fiber',
}

export type IntakeInfoCopy = {
  title: string;
  lead: string;
  points: string[];
  action?: string;
};

/** Fiber's minimum and where it comes from, while fiber is shown. */
export type FiberInfo = { minimum: number; source: FiberMinimumSource };

function fiberPoint({ minimum, source }: FiberInfo) {
  const guideline = {
    grams: formatNumber(FiberMinimum.G_PER_1000_KCAL),
    calories: formatNumber(1000),
  };
  switch (source) {
    case FiberMinimumSource.CalorieTarget:
      return t('shared.intakeInfoCopy.fiberFollowsCalories', guideline);
    case FiberMinimumSource.Guideline:
      return t('shared.intakeInfoCopy.fiberFollowsGuideline', guideline);
    case FiberMinimumSource.ByHand:
      return t('shared.intakeInfoCopy.fiberSetByYou', {
        grams: formatNumber(minimum),
      });
  }
}

/** The macros copy follows whether protein is a minimum or a guide; fiber's explains its minimum and missing figures. */
export function intakeInfoCopy(
  kind: IntakeInfoKind,
  {
    proteinAsMinimum,
    fiber = null,
  }: { proteinAsMinimum: boolean; fiber?: FiberInfo | null },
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
  if (kind === IntakeInfoKind.Fiber)
    return {
      title: t('shared.intakeInfoCopy.aboutFiber'),
      lead: t('shared.intakeInfoCopy.manyFoodsDontListFiber'),
      points: [
        t('shared.intakeInfoCopy.unknownNotZero'),
        t('shared.intakeInfoCopy.whereFiberIsMissing'),
        ...(fiber ? [fiberPoint(fiber)] : []),
        t('shared.intakeInfoCopy.thePercentageIsYourMinimum'),
      ],
      action: t('shared.intakeInfoCopy.changeTheMinimum'),
    };
  return {
    title: t('shared.intakeInfoCopy.aboutYourMacroTargets'),
    lead: t('shared.intakeInfoCopy.targetsAreAReference'),
    points: [
      proteinAsMinimum
        ? t('shared.intakeInfoCopy.proteinIsAMinimum')
        : t('shared.intakeInfoCopy.proteinCarbsAndFat'),
      t('shared.intakeInfoCopy.thePercentagesAreYour'),
    ],
  };
}
