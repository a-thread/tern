import { t } from '@shared/i18n/i18n';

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

/** The macros copy follows whether protein is a minimum or a guide. */
export function intakeInfoCopy(
  kind: IntakeInfoKind,
  { proteinAsMinimum }: { proteinAsMinimum: boolean },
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
      t('shared.intakeInfoCopy.thePercentagesAreYour'),
    ],
  };
}
