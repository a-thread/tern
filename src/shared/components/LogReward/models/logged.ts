import type { LogKind } from './logKind';

/** `spot` narrows where its reward bursts from: the meal it went into. */
export type Logged = { id: string; spot?: string };

/** What has been logged by hand on the viewed day; null while loading, and for a tracker that's off. */
export type DayLogs = Partial<Record<LogKind, Logged[] | null>>;
