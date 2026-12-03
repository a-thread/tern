// Pure parts of the `report-email` function, so they test without Deno.

/** What the `tern.email_report()` trigger sends for each new report. */
export type ReportPayload = {
  id: string;
  kind: 'dish' | 'member';
  target: string;
  at: string;
  reporterId: string;
  reporter: string | null;
  ternary: string | null;
  details: {
    name?: string;
    foods?: string[];
    stop?: string;
    sharedBy?: string | null;
    sharedById?: string;
    userId?: string;
  } | null;
};

export function isReport(body: unknown): body is ReportPayload {
  const b = body as Partial<ReportPayload> | null;
  return (
    typeof b?.id === 'string' &&
    (b.kind === 'dish' || b.kind === 'member') &&
    typeof b.target === 'string'
  );
}

/** Constant-time, so the secret can't be guessed a character at a time. */
export function isAuthorized(header: string | null, secret: string): boolean {
  if (!header || !secret) return false;
  const given = header.replace(/^Bearer\s+/i, '');
  if (given.length !== secret.length) return false;
  let diff = 0;
  for (let i = 0; i < secret.length; i++) {
    diff |= given.charCodeAt(i) ^ secret.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * The email for one report: enough to judge it, and the ids to act on it in SQL. `stopName`
 * is passed in (from stopNames.ts) because Deno and the app's typecheck can't share an import.
 */
export function reportEmail(
  r: ReportPayload,
  stopName: (stopId: string) => string = (id) => id,
): { subject: string; text: string } {
  const d = r.details;
  const what =
    r.kind === 'dish'
      ? `recipe “${d?.name ?? 'removed since'}”`
      : `member name “${d?.name ?? 'left since'}”`;
  const lines = [
    `${r.reporter ?? 'Someone'} reported a ${what} in ${r.ternary ? `the ternary “${r.ternary}”` : 'a ternary'}.`,
    '',
  ];
  if (r.kind === 'dish' && d) {
    lines.push(`Shared by: ${d.sharedBy ?? 'unknown'} (${d.sharedById ?? '?'})`);
    if (d.stop) lines.push(`At: ${stopName(d.stop)}`);
    if (d.foods?.length) lines.push(`Foods: ${d.foods.join('; ')}`);
  }
  if (r.kind === 'member' && d?.userId) lines.push(`Member: ${d.userId}`);
  lines.push(
    `Reported by: ${r.reporterId}`,
    `When: ${r.at}`,
    `Report: ${r.id} (target ${r.target})`,
    '',
    'Look it up in tern.ternary_reports.',
  );
  return {
    subject: `Tern report: ${r.kind === 'dish' ? 'a recipe' : 'a member name'}`,
    text: lines.join('\n'),
  };
}
