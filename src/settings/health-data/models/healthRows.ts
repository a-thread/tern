import { addDays } from '@shared/utils/date';
import { HealthAccess } from '@/domain/health/models/healthAccess';
import { HealthAppState } from '@/domain/health/models/healthAppState';

/** A type's row on the Health data screen: its switch and its access, taken together. */
export enum HealthRowState {
  Off = 'off',
  NeedsPermission = 'needs-permission',
  Reading = 'reading',
}

export function healthRowState(on: boolean, access: HealthAccess) {
  if (!on) return HealthRowState.Off;
  return access === HealthAccess.Connected
    ? HealthRowState.Reading
    : HealthRowState.NeedsPermission;
}

/** What the summary card offers: one action at most. Connect is for first-time setup only. */
export enum HealthSummaryAction {
  None = 'none',
  Connect = 'connect',
  Install = 'install',
  Update = 'update',
}

export function healthSummaryAction(
  app: HealthAppState,
  rows: readonly HealthRowState[],
): HealthSummaryAction {
  if (app === HealthAppState.NotInstalled) return HealthSummaryAction.Install;
  if (app === HealthAppState.NeedsUpdate) return HealthSummaryAction.Update;
  if (app !== HealthAppState.Ready) return HealthSummaryAction.None;
  // Once something is read, a type still waiting is asked for from its own row, not here too.
  return rows.includes(HealthRowState.NeedsPermission) &&
    !rows.includes(HealthRowState.Reading)
    ? HealthSummaryAction.Connect
    : HealthSummaryAction.None;
}

/** The 7 days before `today`: today is never whole yet, so it would pull the average down. */
const lastWeek = (today: string) =>
  Array.from({ length: 7 }, (_, i) => addDays(today, -(i + 1)));

/** Average steps a day over the past week, from the health app alone; null when it read none. */
export function weekStepsAverage(
  healthStepsByDay: Readonly<Record<string, number>>,
  today: string,
): number | null {
  const steps = lastWeek(today).map((d) => healthStepsByDay[d] ?? 0);
  const total = steps.reduce((a, b) => a + b, 0);
  return total > 0 ? Math.round(total / steps.length) : null;
}

/** How many of `readDays` (one per workout or night read) fall in today and the 6 days before. */
export function weekDayCount(
  readDays: readonly string[],
  today: string,
): number {
  // Unlike steps, today counts: last night is filed under today, and a workout is whole once done.
  const week = new Set([today, ...lastWeek(today).slice(0, 6)]);
  return readDays.filter((d) => week.has(d)).length;
}
