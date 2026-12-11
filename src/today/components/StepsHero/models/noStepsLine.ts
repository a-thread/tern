import { HealthAccess } from '@/domain/health/models/healthAccess';
import { t } from '@shared/i18n/i18n';

export type NoStepsLine = {
  text: string;
  /** Tapping it opens Settings › Health data, where it can be fixed. */
  opensHealthData: boolean;
};

/** Today only (a past day can't be fixed here); a link only when Health data can help. */
export function noStepsLine({
  status,
  readSteps,
  isToday,
  movementGoal,
}: {
  status: HealthAccess;
  readSteps: boolean;
  isToday: boolean;
  /** Minutes of movement that make a goal day; 0 while movement isn't tracked. */
  movementGoal: number;
}): NoStepsLine | null {
  if (!isToday) return null;
  switch (status) {
    case HealthAccess.Connected:
      return readSteps
        ? null
        : {
            text:
              movementGoal > 0
                ? t('today.noStepsLine.readingStepsIsOffOrMove', {
                    movementGoal,
                  })
                : t('today.noStepsLine.readingStepsIsOff'),
            opensHealthData: true,
          };
    case HealthAccess.NeedsPermission:
      return movementGoal > 0
        ? {
            text: t('today.noStepsLine.connectStepsOrMove', { movementGoal }),
            opensHealthData: true,
          }
        : {
            text: t('today.noStepsLine.connectStepsToStart'),
            opensHealthData: true,
          };
    default:
      return movementGoal > 0
        ? {
            text: t('today.noStepsLine.minOfMovementMakes', { movementGoal }),
            opensHealthData: false,
          }
        : {
            text: t('today.noStepsLine.stepsCantBeRead'),
            opensHealthData: false,
          };
  }
}
