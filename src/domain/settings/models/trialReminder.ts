import { type Trial, TrialUnit } from '../../subscription/models/subscription';

/** The one reminder before a free trial turns into a paid plan. */
export class TrialReminder {
  static readonly ID = 'tern-trial';
  static readonly DAYS_BEFORE = 3;
}

/** Whether a trial is long enough to be warned about before it ends. */
export const trialGetsReminder = ({ count, unit }: Trial) =>
  unit !== TrialUnit.Day || count > TrialReminder.DAYS_BEFORE;

/** When to remind about a trial ending; null once that moment has passed. */
export function trialReminderAt(trialEndsAt: string, now: Date): Date | null {
  const at = new Date(trialEndsAt);
  at.setDate(at.getDate() - TrialReminder.DAYS_BEFORE);
  return at > now ? at : null;
}
