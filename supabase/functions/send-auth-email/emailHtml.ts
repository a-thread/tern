// Lays out one auth email as HTML and plain text. Inline styles and tables, because email
// clients ignore stylesheets.

// Matches AuthEmail in authEmail.ts, declared here because Deno and the app's typecheck can't
// share an import.
type Email = {
  copy: { subject: string; heading: string; body: string; action?: string };
  url?: string;
  code?: string;
};

export type EmailStyle = {
  /** Shown as text when there's no logo, and as the logo's alt text. */
  name: string;
  /** A public image URL: email can't use the app's bundled assets. */
  logoUrl?: string;
  background: string;
  card: string;
  ink: string;
  muted: string;
  button: string;
  onButton: string;
};

export class EmailStyles {
  /** Hex values copied from `@shared/theme` colors (paper, card, ink, ink2, coral, onAction). */
  static readonly TERN: EmailStyle = {
    name: 'Tern',
    background: '#F5F3EE',
    card: '#FFFFFF',
    ink: '#26262B',
    muted: '#63636A',
    button: '#C23A19',
    onButton: '#FFFFFF',
  };

  static readonly PLAIN: EmailStyle = {
    name: '',
    background: '#F4F4F5',
    card: '#FFFFFF',
    ink: '#18181B',
    muted: '#52525B',
    button: '#18181B',
    onButton: '#FFFFFF',
  };
}

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

export function renderEmail(
  email: Email,
  style: EmailStyle,
  greeting: string | null,
): { subject: string; html: string; text: string } {
  const { copy, url, code } = email;
  const hi = greeting ? `Hi ${greeting},` : null;

  const logo = style.logoUrl
    ? `<img src="${escape(style.logoUrl)}" alt="${escape(style.name)}" height="40" style="display:block;border:0;height:40px;">`
    : style.name
      ? `<div style="font-size:22px;font-weight:700;color:${style.ink};">${escape(style.name)}</div>`
      : '';
  const button =
    url && copy.action
      ? `<a href="${escape(url)}" style="display:inline-block;background:${style.button};color:${style.onButton};text-decoration:none;font-weight:600;font-size:16px;padding:14px 24px;border-radius:12px;">${escape(copy.action)}</a>`
      : '';
  const codeBlock = code
    ? `<div style="font-size:32px;font-weight:700;letter-spacing:6px;color:${style.ink};">${escape(code)}</div>`
    : '';
  const fallback = url
    ? `<p style="margin:24px 0 0;font-size:13px;line-height:1.5;color:${style.muted};">If the button doesn't work, open this link:<br><a href="${escape(url)}" style="color:${style.muted};word-break:break-all;">${escape(url)}</a></p>`
    : '';

  const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(copy.subject)}</title></head>
<body style="margin:0;padding:0;background:${style.background};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${style.background};font-family:${FONT};">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;">
${logo ? `<tr><td style="padding:0 8px 20px;">${logo}</td></tr>` : ''}
<tr><td style="background:${style.card};border-radius:16px;padding:32px 28px;">
<h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:${style.ink};">${escape(copy.heading)}</h1>
${hi ? `<p style="margin:0 0 8px;font-size:16px;line-height:1.5;color:${style.ink};">${escape(hi)}</p>` : ''}
<p style="margin:0 0 24px;font-size:16px;line-height:1.5;color:${style.ink};">${escape(copy.body)}</p>
${button}${codeBlock}${fallback}
</td></tr>
</table>
</td></tr>
</table>
</body></html>`;

  const text = [
    hi,
    copy.heading,
    '',
    copy.body,
    url ? `\n${copy.action ?? 'Open'}: ${url}` : null,
    code ? `\nCode: ${code}` : null,
  ]
    .filter((line) => line !== null)
    .join('\n');

  return { subject: copy.subject, html, text };
}
