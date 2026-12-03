// Pure parts of the `send-auth-email` hook, so they test without Deno: which app an email is
// for, who gets it, its link or code, and its words.

export enum App {
  Tern = 'tern',
  /** Every other app in the project, until it has its own copy here. */
  Other = 'other',
}

/** Supabase's `email_action_type`. */
export enum EmailAction {
  Signup = 'signup',
  Invite = 'invite',
  MagicLink = 'magiclink',
  Recovery = 'recovery',
  EmailChange = 'email_change',
  /** A sign-in code (signInWithOtp). */
  Email = 'email',
  Reauthentication = 'reauthentication',
  PasswordChanged = 'password_changed_notification',
  EmailChanged = 'email_changed_notification',
  PhoneChanged = 'phone_changed_notification',
  IdentityLinked = 'identity_linked_notification',
  IdentityUnlinked = 'identity_unlinked_notification',
  MfaEnrolled = 'mfa_factor_enrolled_notification',
  MfaUnenrolled = 'mfa_factor_unenrolled_notification',
}

/** What Supabase sends the hook (only the fields used here). */
export type HookPayload = {
  user: {
    email: string;
    new_email?: string;
    user_metadata?: { first_name?: string; app?: string } | null;
  };
  email_data: {
    token: string;
    token_hash: string;
    token_new: string;
    token_hash_new: string;
    redirect_to: string;
    email_action_type: string;
    site_url: string;
    old_email?: string;
  };
};

export function isHookPayload(body: unknown): body is HookPayload {
  const b = body as Partial<HookPayload> | null;
  return (
    typeof b?.user?.email === 'string' &&
    typeof b.email_data?.email_action_type === 'string' &&
    typeof b.email_data.redirect_to === 'string'
  );
}

/**
 * The app an email is for. The redirect is per request, so it wins over the account's tag
 * (accounts are shared between apps); the tag only counts when Supabase dropped the redirect
 * for the Site URL, as for a dashboard invite or an unlisted redirect.
 */
export function appFor(p: HookPayload): App {
  const to = p.email_data.redirect_to;
  if (/^tern:/i.test(to) || /[?&]app=tern(&|#|$)/.test(to)) return App.Tern;
  const usedSiteUrl = !to || to.replace(/\/$/, '') === p.email_data.site_url.replace(/\/$/, '');
  if (usedSiteUrl && p.user.user_metadata?.app === App.Tern) return App.Tern;
  return App.Other;
}

/** The link that confirms an email and opens the app, as Supabase's own templates build it. */
export function verifyUrl(supabaseUrl: string, tokenHash: string, p: HookPayload): string {
  const q = new URLSearchParams({
    token: tokenHash,
    type: p.email_data.email_action_type,
    redirect_to: p.email_data.redirect_to,
  });
  return `${supabaseUrl.replace(/\/$/, '')}/auth/v1/verify?${q}`;
}

export type Copy = {
  subject: string;
  heading: string;
  body: string;
  /** The button's words, for an email with a link. */
  action?: string;
};

/** One email to send: the words, and the link or code it carries. */
export type AuthEmail = {
  to: string;
  copy: Copy;
  url?: string;
  code?: string;
};

/**
 * Every email for one hook call. A secure email change sends two, and Supabase's field names
 * are reversed there: `token_hash_new` goes to the current address, `token_hash` to the new one.
 */
export function authEmails(p: HookPayload, supabaseUrl: string, app: App): AuthEmail[] {
  const d = p.email_data;
  const action = d.email_action_type as EmailAction;
  const link = (hash: string) => verifyUrl(supabaseUrl, hash, p);
  if (action === EmailAction.EmailChange) {
    const newEmail = p.user.new_email ?? p.user.email;
    const toNew = { to: newEmail, copy: copyFor(app, action, p), url: link(d.token_hash) };
    if (!d.token_hash_new) return [toNew];
    const toCurrent = {
      to: p.user.email,
      copy: copyFor(app, action, p, { current: true }),
      url: link(d.token_hash_new),
    };
    return [toCurrent, toNew];
  }
  const copy = copyFor(app, action, p);
  if (action === EmailAction.Reauthentication || (action === EmailAction.Email && !d.token_hash)) {
    return [{ to: p.user.email, copy, code: d.token }];
  }
  return [{ to: p.user.email, copy, url: copy.action ? link(d.token_hash) : undefined }];
}

const NOT_YOU = "If this wasn't you, reset your password straight away.";

function copyFor(
  app: App,
  action: EmailAction,
  p: HookPayload,
  options: { current?: boolean } = {},
): Copy {
  const name = app === App.Tern ? 'Tern' : 'your account';
  const of = app === App.Tern ? ' to Tern' : '';
  const brand = app === App.Tern ? 'Tern ' : '';
  switch (action) {
    case EmailAction.Signup:
      return {
        subject: `Confirm your ${brand}account`,
        heading: 'Confirm your email',
        body:
          app === App.Tern
            ? 'Tap below to confirm your email, and your journey is saved to your account.'
            : 'Follow the link below to confirm your email.',
        action: 'Confirm email',
      };
    case EmailAction.Recovery:
      return {
        subject: `Reset your ${brand}password`,
        heading: 'Reset your password',
        body: "Tap below to choose a new password. If you didn't ask for this, you can ignore it.",
        action: 'Choose a new password',
      };
    case EmailAction.MagicLink:
    case EmailAction.Email:
      return {
        subject: `Your ${brand}sign-in link`,
        heading: `Sign in${of}`,
        body: "Tap below to sign in. If you didn't ask for this, you can ignore it.",
        action: 'Sign in',
      };
    case EmailAction.Invite:
      return {
        subject: app === App.Tern ? "You're invited to Tern" : "You've been invited",
        heading: "You're invited",
        body: `Tap below to accept the invite and set up ${name}.`,
        action: 'Accept invite',
      };
    case EmailAction.EmailChange:
      return {
        subject: `Confirm your new ${brand}email`,
        heading: 'Confirm your new email',
        body: options.current
          ? `Tap below to confirm changing your email from ${p.user.email} to ${p.user.new_email ?? 'a new address'}.`
          : `Tap below to confirm ${p.user.new_email ?? p.user.email} as your new email.`,
        action: 'Confirm email',
      };
    case EmailAction.Reauthentication:
      return {
        subject: `Your ${brand}verification code`,
        heading: 'Your verification code',
        body: "Enter this code to confirm it's you. If you didn't ask for it, you can ignore it.",
      };
    case EmailAction.PasswordChanged:
      return notice(brand, 'Your password was changed', NOT_YOU);
    case EmailAction.EmailChanged:
      return notice(
        brand,
        'Your email was changed',
        `Your sign-in email changed from ${p.email_data.old_email ?? 'your old address'} to ${p.user.email}. ${NOT_YOU}`,
      );
    case EmailAction.PhoneChanged:
      return notice(brand, 'Your phone number was changed', NOT_YOU);
    case EmailAction.IdentityLinked:
      return notice(brand, 'A sign-in method was added', NOT_YOU);
    case EmailAction.IdentityUnlinked:
      return notice(brand, 'A sign-in method was removed', NOT_YOU);
    case EmailAction.MfaEnrolled:
      return notice(brand, 'Two-step verification was turned on', NOT_YOU);
    case EmailAction.MfaUnenrolled:
      return notice(brand, 'Two-step verification was turned off', NOT_YOU);
    default:
      return notice(brand, 'A change to your account', NOT_YOU);
  }
}

const notice = (brand: string, heading: string, body: string): Copy => ({
  subject: brand ? `${brand.trim()}: ${heading}` : heading,
  heading,
  body,
});

/** The first name to greet, from the account; none for another app or an unnamed account. */
export const greetingName = (p: HookPayload, app: App): string | null =>
  app === App.Tern ? p.user.user_metadata?.first_name?.trim() || null : null;
