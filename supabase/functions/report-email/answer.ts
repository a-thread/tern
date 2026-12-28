// What the `report-email` function does with a request, with Resend's settings passed in.

import { isAuthorized, isReport, reportEmail } from './reportEmail.ts';
import { stopName } from './stopNames.ts';

export type ReportDeps = {
  secret: string;
  resendKey: string | undefined;
  from: string | undefined;
  to: string | undefined;
  fetch: typeof fetch;
};

export async function answerReport(
  authorization: string | null,
  body: () => Promise<unknown>,
  deps: ReportDeps,
): Promise<{ status: number; body: string }> {
  if (!isAuthorized(authorization, deps.secret)) return { status: 401, body: 'unauthorized' };
  const report = await body().catch(() => null);
  if (!isReport(report)) return { status: 400, body: 'not a report' };

  const { subject, text } = reportEmail(report, stopName);
  // Nothing retries a report, so every failure has to name it.
  try {
    const res = await deps.fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${deps.resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from: deps.from, to: deps.to, subject, text }),
    });
    if (res.ok) return { status: 200, body: 'ok' };
    console.error(`Resend answered ${res.status} for report ${report.id}: ${await res.text()}`);
  } catch (e) {
    console.error(`Could not reach Resend for report ${report.id}`, e);
  }
  return { status: 502, body: 'could not send' };
}
