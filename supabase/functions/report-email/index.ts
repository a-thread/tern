// Emails each ternary report; only the `tern.email_report()` trigger calls it, with the shared
// secret from Vault. Setup: supabase/README.md, "Reports".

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
