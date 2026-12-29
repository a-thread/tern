import type { Session } from '@supabase/supabase-js';

/** The account's sign-in calls. Each rejects with the server's error. */
export interface AuthRepository {
  session(): Promise<Session | null>;
  /** `recovery` is true when the change came from a password-reset link. Returns unsubscribe. */
  onChange(
    listener: (session: Session | null, recovery: boolean) => void,
  ): () => void;
  /** Signs in with the tokens an email link carried. False if they were refused. */
  useTokens(accessToken: string, refreshToken: string): Promise<boolean>;
  signIn(email: string, password: string): Promise<void>;
  signUp(
    email: string,
    password: string,
    redirectTo: string,
    metadata: Record<string, string>,
  ): Promise<void>;
  sendPasswordReset(email: string, redirectTo: string): Promise<void>;
  updatePassword(password: string): Promise<void>;
  signOut(): Promise<void>;
}
