import { t } from '@shared/i18n/i18n';
import { StepsStatus } from '../../domain/activity/models/stepsStatus';

/** No Settings link where the phone can't read steps at all. */
export function noStepsNote(status: StepsStatus, readSteps: boolean): string {
  switch (status) {
    case StepsStatus.Connected:
      return readSteps ? '' : t('trends.steps.readingOff');
    case StepsStatus.NeedsPermission:
      return t('trends.steps.connect');
    default:
      return t('trends.steps.unavailable');
  }
}
