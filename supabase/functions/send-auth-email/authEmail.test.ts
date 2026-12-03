import { App, appFor, authEmails, greetingName, isHookPayload, type HookPayload } from './authEmail';
import { EmailStyles, renderEmail } from './emailHtml';

const SUPABASE = 'https://ref.supabase.co';

const payload = (
  over: Partial<HookPayload['email_data']> = {},
  user: Partial<HookPayload['user']> = {},
): HookPayload => ({
  user: { email: 'maya@example.com', user_metadata: { first_name: 'Maya' }, ...user },
  email_data: {
    token: '123456',
    token_hash: 'hash-a',
    token_new: '',
    token_hash_new: '',
    redirect_to: 'tern:///?app=tern',
    email_action_type: 'signup',
    site_url: 'https://lichen.example.com',
    ...over,
  },
});

describe('appFor', () => {
  it('picks Tern from its own link, in a build and in Expo Go', () => {
    expect(appFor(payload({ redirect_to: 'tern:///' }))).toBe(App.Tern);
    expect(appFor(payload({ redirect_to: 'exp://192.168.1.4:8081/--/?app=tern' }))).toBe(App.Tern);
  });

  it("goes by the request, not the account: a Tern account resetting from another app isn't Tern", () => {
    const p = payload(
      { redirect_to: 'https://lichen.example.com/reset' },
      { user_metadata: { app: 'tern' } },
    );
    expect(appFor(p)).toBe(App.Other);
  });

  it("falls back to the account's tag only when the redirect became the Site URL", () => {
    const site = { redirect_to: 'https://lichen.example.com/' };
    expect(appFor(payload(site, { user_metadata: { app: 'tern' } }))).toBe(App.Tern);
    expect(appFor(payload(site, { user_metadata: {} }))).toBe(App.Other);
  });

  it("doesn't take app=terns or a path for the marker", () => {
    expect(appFor(payload({ redirect_to: 'https://x.com/?app=terns' }))).toBe(App.Other);
    expect(appFor(payload({ redirect_to: 'https://x.com/app=tern' }))).toBe(App.Other);
  });
});

describe('authEmails', () => {
  it('links a signup to Supabase verify, keeping the redirect', () => {
    const [email] = authEmails(payload(), SUPABASE, App.Tern);
    const url = new URL(email.url!);
    expect(email.to).toBe('maya@example.com');
    expect(url.origin + url.pathname).toBe(`${SUPABASE}/auth/v1/verify`);
    expect(url.searchParams.get('token')).toBe('hash-a');
    expect(url.searchParams.get('type')).toBe('signup');
    expect(url.searchParams.get('redirect_to')).toBe('tern:///?app=tern');
    expect(email.copy.subject).toBe('Confirm your Tern account');
  });

  it('pairs the reversed hashes on a secure email change', () => {
    const p = payload(
      { email_action_type: 'email_change', token_hash: 'for-new', token_hash_new: 'for-current' },
      { new_email: 'maya@new.com' },
    );
    const emails = authEmails(p, SUPABASE, App.Tern);
    const tokenFor = (to: string) =>
      new URL(emails.find((e) => e.to === to)!.url!).searchParams.get('token');
    expect(emails).toHaveLength(2);
    expect(tokenFor('maya@example.com')).toBe('for-current');
    expect(tokenFor('maya@new.com')).toBe('for-new');
  });

  it('sends one email to the new address when secure email change is off', () => {
    const p = payload({ email_action_type: 'email_change' }, { new_email: 'maya@new.com' });
    const emails = authEmails(p, SUPABASE, App.Tern);
    expect(emails.map((e) => e.to)).toEqual(['maya@new.com']);
  });

  it('sends a code, not a link, to reauthenticate', () => {
    const [email] = authEmails(payload({ email_action_type: 'reauthentication' }), SUPABASE, App.Tern);
    expect(email.code).toBe('123456');
    expect(email.url).toBeUndefined();
  });

  it('sends a notice with no link for a security notification', () => {
    const p = payload({ email_action_type: 'password_changed_notification' });
    const [email] = authEmails(p, SUPABASE, App.Tern);
    expect(email.url).toBeUndefined();
    expect(email.copy.subject).toBe('Tern: Your password was changed');
  });

  it("keeps Tern's name out of another app's email", () => {
    const [email] = authEmails(payload(), SUPABASE, App.Other);
    expect(email.copy.subject).toBe('Confirm your account');
    expect(JSON.stringify(email.copy)).not.toMatch(/tern/i);
  });
});

describe('renderEmail', () => {
  it('escapes the name it greets', () => {
    const p = payload({}, { user_metadata: { first_name: '<b>Maya</b>' } });
    const [email] = authEmails(p, SUPABASE, App.Tern);
    const { html } = renderEmail(email, EmailStyles.TERN, greetingName(p, App.Tern));
    expect(html).toContain('Hi &lt;b&gt;Maya&lt;/b&gt;,');
    expect(html).not.toContain('<b>Maya</b>');
  });

  it('greets by name only in Tern', () => {
    expect(greetingName(payload(), App.Tern)).toBe('Maya');
    expect(greetingName(payload(), App.Other)).toBeNull();
  });
});

describe('isHookPayload', () => {
  it('needs a user email and the email data', () => {
    expect(isHookPayload(payload())).toBe(true);
    expect(isHookPayload({ user: { email: 'a@b.c' } })).toBe(false);
    expect(isHookPayload(null)).toBe(false);
  });
});
