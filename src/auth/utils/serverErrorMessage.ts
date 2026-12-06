import { t } from '@shared/i18n/i18n';

/** Server errors Tern explains in its own words; the values are keys in `auth.serverError`. */
export enum ServerError {
  InvalidCredentials = 'invalidCredentials',
  EmailNotConfirmed = 'emailNotConfirmed',
  AccountExists = 'accountExists',
  WeakPassword = 'weakPassword',
  SamePassword = 'samePassword',
  EmailRejected = 'emailRejected',
  TooManyTries = 'tooManyTries',
  SignUpClosed = 'signUpClosed',
  LinkExpired = 'linkExpired',
  EmailNotSent = 'emailNotSent',
  AccountBlocked = 'accountBlocked',
  NoConnection = 'noConnection',
}

/** Supabase Auth's error codes (`AuthError.code`). */
const BY_CODE = new Map<string, ServerError>(
  Object.entries({
    invalid_credentials: ServerError.InvalidCredentials,
    email_not_confirmed: ServerError.EmailNotConfirmed,
    user_already_exists: ServerError.AccountExists,
    email_exists: ServerError.AccountExists,
    weak_password: ServerError.WeakPassword,
    same_password: ServerError.SamePassword,
    email_address_invalid: ServerError.EmailRejected,
    email_address_not_authorized: ServerError.EmailRejected,
    over_request_rate_limit: ServerError.TooManyTries,
    over_email_send_rate_limit: ServerError.TooManyTries,
    signup_disabled: ServerError.SignUpClosed,
    email_provider_disabled: ServerError.SignUpClosed,
    session_not_found: ServerError.LinkExpired,
    session_expired: ServerError.LinkExpired,
    otp_expired: ServerError.LinkExpired,
    flow_state_expired: ServerError.LinkExpired,
    flow_state_not_found: ServerError.LinkExpired,
    reauthentication_needed: ServerError.LinkExpired,
    hook_timeout: ServerError.EmailNotSent,
    hook_timeout_after_retry: ServerError.EmailNotSent,
    hook_payload_over_size_limit: ServerError.EmailNotSent,
    hook_payload_invalid_content_type: ServerError.EmailNotSent,
    user_banned: ServerError.AccountBlocked,
    request_timeout: ServerError.NoConnection,
  }),
);

/** Error classes that mean the server was never reached, or the session is gone. */
const BY_NAME = new Map<string, ServerError>([
  ['AuthRetryableFetchError', ServerError.NoConnection],
  ['FunctionsFetchError', ServerError.NoConnection],
  ['AuthSessionMissingError', ServerError.LinkExpired],
]);

/** Which known server error this is, or null for one Tern has no words for. */
export function serverErrorOf(e: unknown): ServerError | null {
  if (typeof e !== 'object' || e === null) return null;
  const { code, name, status, message } = e as {
    code?: unknown;
    name?: unknown;
    status?: unknown;
    message?: unknown;
  };
  // A Map, so a code like "constructor" can't find Object.prototype.
  const known =
    (typeof code === 'string' && BY_CODE.get(code)) ||
    (typeof name === 'string' && BY_NAME.get(name));
  if (known) return known;
  if (status === 429) return ServerError.TooManyTries;
  // React Native's fetch fails with a bare TypeError when offline.
  if (e instanceof TypeError && /network request failed/i.test(String(message)))
    return ServerError.NoConnection;
  return null;
}

/** What to show for a failed request: Tern's words for a known error, else `fallback`, never the server's own text. */
export function serverErrorMessage(e: unknown, fallback: string): string {
  const known = serverErrorOf(e);
  return known ? t(`auth.serverError.${known}`) : fallback;
}
