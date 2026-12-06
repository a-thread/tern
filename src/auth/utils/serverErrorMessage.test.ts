import {
  AuthApiError,
  AuthRetryableFetchError,
  AuthSessionMissingError,
  FunctionsFetchError,
} from '@supabase/supabase-js';
import { Lang, Language } from '@shared/i18n/i18n';
import {
  ServerError,
  serverErrorMessage,
  serverErrorOf,
} from './serverErrorMessage';

/** What Supabase Auth rejects with: an English message, a status and a code. */
const authError = (message: string, code?: string, status = 400) =>
  new AuthApiError(message, status, code);

const FALLBACK = 'Unable to create account. Please try again.';

describe('serverErrorOf', () => {
  it('knows Supabase Auth errors by their code', () => {
    expect(
      serverErrorOf(
        authError('Invalid login credentials', 'invalid_credentials'),
      ),
    ).toBe(ServerError.InvalidCredentials);
    expect(
      serverErrorOf(
        authError('User already registered', 'user_already_exists', 422),
      ),
    ).toBe(ServerError.AccountExists);
    expect(
      serverErrorOf(
        authError(
          'New password should be different from the old password.',
          'same_password',
          422,
        ),
      ),
    ).toBe(ServerError.SamePassword);
    expect(
      serverErrorOf(
        authError('Hook timed out', 'hook_timeout_after_retry', 500),
      ),
    ).toBe(ServerError.EmailNotSent);
  });

  it('treats any 429 as too many tries, coded or not', () => {
    expect(
      serverErrorOf(authError('email rate limit exceeded', undefined, 429)),
    ).toBe(ServerError.TooManyTries);
  });

  it('knows an unreachable server and a missing session by the error class', () => {
    const offline = new AuthRetryableFetchError('Failed to fetch', 0);
    const noSession = new AuthSessionMissingError();
    expect(serverErrorOf(offline)).toBe(ServerError.NoConnection);
    expect(serverErrorOf(new FunctionsFetchError('Failed to fetch'))).toBe(
      ServerError.NoConnection,
    );
    expect(serverErrorOf(new TypeError('Network request failed'))).toBe(
      ServerError.NoConnection,
    );
    expect(serverErrorOf(noSession)).toBe(ServerError.LinkExpired);
  });

  it('has no words for anything else', () => {
    expect(
      serverErrorOf(authError('Something new', 'some_new_code', 500)),
    ).toBeNull();
    expect(
      serverErrorOf(new Error('Tern Plus is needed to add to an account')),
    ).toBeNull();
    expect(serverErrorOf({ code: 'constructor', name: 'toString' })).toBeNull();
    expect(serverErrorOf(authError('Odd', 'constructor'))).toBeNull();
    // Only Supabase's own errors count, not anything with a code on it.
    expect(serverErrorOf({ code: 'invalid_credentials' })).toBeNull();
    expect(serverErrorOf('a string')).toBeNull();
    expect(serverErrorOf(null)).toBeNull();
  });
});

describe('serverErrorMessage', () => {
  afterEach(() => Language.change(Lang.En));

  it('says a known error in Tern’s words, not the server’s', () => {
    expect(
      serverErrorMessage(
        authError('User already registered', 'user_already_exists'),
        FALLBACK,
      ),
    ).toBe('There’s already an account with this email. Try signing in.');
  });

  it('shows the fallback, never the server’s text, for an unknown error', () => {
    expect(
      serverErrorMessage(authError('Database error saving new user'), FALLBACK),
    ).toBe(FALLBACK);
  });

  it('speaks Spanish and Portuguese', async () => {
    const e = authError('Email not confirmed', 'email_not_confirmed');
    await Language.change(Lang.Es);
    expect(serverErrorMessage(e, FALLBACK)).toBe(
      'Primero confirma tu correo. El enlace está en el correo que te enviamos.',
    );
    await Language.change(Lang.Pt);
    expect(serverErrorMessage(e, FALLBACK)).toBe(
      'Primeiro confirme seu e-mail. O link está no e-mail que enviamos.',
    );
  });

  it('has words for every known error in every language', async () => {
    for (const lang of Object.values(Lang)) {
      await Language.change(lang);
      for (const code of Object.values(A_CODE_FOR)) {
        expect(
          serverErrorMessage(authError('Server text', code), FALLBACK),
        ).not.toBe(FALLBACK);
      }
    }
  });
});

/** One code per known error; a Record so a new ServerError fails typecheck until it's here. */
const A_CODE_FOR: Record<ServerError, string> = {
  [ServerError.InvalidCredentials]: 'invalid_credentials',
  [ServerError.EmailNotConfirmed]: 'email_not_confirmed',
  [ServerError.AccountExists]: 'user_already_exists',
  [ServerError.WeakPassword]: 'weak_password',
  [ServerError.SamePassword]: 'same_password',
  [ServerError.EmailRejected]: 'email_address_invalid',
  [ServerError.TooManyTries]: 'over_request_rate_limit',
  [ServerError.SignUpClosed]: 'signup_disabled',
  [ServerError.LinkExpired]: 'otp_expired',
  [ServerError.EmailNotSent]: 'hook_timeout',
  [ServerError.AccountBlocked]: 'user_banned',
  [ServerError.NoConnection]: 'request_timeout',
};
