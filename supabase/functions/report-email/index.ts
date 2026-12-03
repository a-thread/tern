// The `report-email` Edge Function: emails each ternary report as it's saved, through Resend.
// Called only by the `tern.email_report()` trigger, with the shared secret from Vault.
//
// Deploy with `supabase functions deploy report-email --no-verify-jwt` (the trigger sends the
// shared secret, not a JWT). Secrets: REPORT_EMAIL_SECRET, RESEND_API_KEY, REPORT_EMAIL_TO,
// REPORT_EMAIL_FROM. See supabase/README.md, "Reports".

import { isAuthorized, isReport, reportEmail } from './reportEmail.ts';
import { stopName } from './stopNames.ts';

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('POST only', { status: 405 });
  if (!isAuthorized(req.headers.get('Authorization'), Deno.env.get('REPORT_EMAIL_SECRET') ?? '')) {
    return new Response('unauthorized', { status: 401 });
  }
  const body = await req.json().catch(() => null);
  if (!isReport(body)) return new Response('not a report', { status: 400 });

  const { subject, text } = reportEmail(body, stopName);
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: Deno.env.get('REPORT_EMAIL_FROM'),
      to: Deno.env.get('REPORT_EMAIL_TO'),
      subject,
      text,
    }),
  });
  if (!res.ok) {
    console.error(`Resend answered ${res.status} for report ${body.id}: ${await res.text()}`);
    return new Response('could not send', { status: 502 });
  }
  return new Response('ok');
});
