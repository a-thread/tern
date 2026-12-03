// The `send-auth-email` Auth Hook: sends every auth email in the project (all its apps, not
// just Tern) through Resend, in the asking app's branding. If it fails, Supabase sends
// nothing, so sign-up and password reset stop working for every app.
//
// Deploy with `supabase functions deploy send-auth-email --no-verify-jwt` (Supabase signs the
// request instead of sending a JWT). Secrets: SEND_EMAIL_HOOK_SECRET, RESEND_API_KEY,
// TERN_AUTH_EMAIL_FROM, OTHER_AUTH_EMAIL_FROM, optional TERN_EMAIL_LOGO_URL. See
// supabase/README.md, "Auth emails".

import { Webhook } from 'https://esm.sh/standardwebhooks@1.0.0';
import { App, appFor, authEmails, greetingName, isHookPayload } from './authEmail.ts';
import { EmailStyles, renderEmail } from './emailHtml.ts';

const fail = (status: number, message: string) =>
  new Response(JSON.stringify({ error: { http_code: status, message } }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

Deno.serve(async (req) => {
  if (req.method !== 'POST') return fail(405, 'POST only');
  const raw = await req.text();
  let body: unknown;
  try {
    const secret = (Deno.env.get('SEND_EMAIL_HOOK_SECRET') ?? '').replace('v1,whsec_', '');
    body = new Webhook(secret).verify(raw, Object.fromEntries(req.headers));
  } catch {
    return fail(401, 'bad signature');
  }
  if (!isHookPayload(body)) return fail(400, 'not an auth email');

  const app = appFor(body);
  const style =
    app === App.Tern
      ? { ...EmailStyles.TERN, logoUrl: Deno.env.get('TERN_EMAIL_LOGO_URL') || undefined }
      : EmailStyles.PLAIN;
  const from = Deno.env.get(app === App.Tern ? 'TERN_AUTH_EMAIL_FROM' : 'OTHER_AUTH_EMAIL_FROM');
  const greeting = greetingName(body, app);

  for (const email of authEmails(body, Deno.env.get('SUPABASE_URL')!, app)) {
    const { subject, html, text } = renderEmail(email, style, greeting);
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to: email.to, subject, html, text }),
    });
    if (!res.ok) {
      const detail = await res.text();
      console.error(`Resend answered ${res.status} for ${body.email_data.email_action_type}: ${detail}`);
      return fail(500, 'could not send the email');
    }
  }
  return new Response('{}', { headers: { 'Content-Type': 'application/json' } });
});
