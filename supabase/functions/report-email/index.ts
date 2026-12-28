// The `report-email` Edge Function: emails each ternary report as it's saved, through Resend.
// Called only by the `tern.email_report()` trigger, with the shared secret from Vault.
//
// Deploy with `supabase functions deploy report-email --no-verify-jwt` (the trigger sends the
// shared secret, not a JWT). Secrets: REPORT_EMAIL_SECRET, RESEND_API_KEY, REPORT_EMAIL_TO,
// REPORT_EMAIL_FROM. See supabase/README.md, "Reports".

import { answerReport } from './answer.ts';

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('POST only', { status: 405 });
  const { status, body } = await answerReport(req.headers.get('Authorization'), () => req.json(), {
    secret: Deno.env.get('REPORT_EMAIL_SECRET') ?? '',
    resendKey: Deno.env.get('RESEND_API_KEY'),
    from: Deno.env.get('REPORT_EMAIL_FROM'),
    to: Deno.env.get('REPORT_EMAIL_TO'),
    fetch,
  });
  return new Response(body, { status });
});
