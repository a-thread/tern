import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import * as Linking from 'expo-linking';
import type { Session } from '@supabase/supabase-js';
import { Language } from '@shared/i18n/i18n';
import type { AuthRepository } from './auth.repository';
import { emailLinkParams, parseAuthLink } from './authUrl';

type AuthContextValue = {
  loading: boolean;
  session: Session | null;
  /** The sign-in screens are open. Without an account the app runs on this phone's data. */
  signingIn: boolean;
  passwordRecoveryPending: boolean;
  startOnSignUp: boolean;
  openSignIn: (options?: { toSignUp?: boolean }) => void;
  closeSignIn: () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, firstName: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  /** Ends the session; the app goes back to this phone's data. */
  signOut: () => Promise<void>;
};

// Optional: without an account there's no provider, and `useAuth` is null.
const AuthContext = createContext<AuthContextValue | null>(null);

/** Only mounted when Supabase is configured — see AuthGate. */
export function AuthProvider({
  repo,
  children,
}: {
  repo: AuthRepository | undefined;
  children: React.ReactNode;
}) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [passwordRecoveryPending, setRecovery] = useState(false);
  const [startOnSignUp, setStartOnSignUp] = useState(false);

  useEffect(() => {
    if (!repo) return;
    repo.session().then((current) => {
      setSession(current);
      setLoading(false);
    });
    return repo.onChange((next, recovery) => {
      if (recovery) setRecovery(true);
      setSession(next);
    });
  }, [repo]);

  // Email confirmation and password-reset links open the app with the
  // session tokens in the URL; use them to sign the person in.
  useEffect(() => {
    if (!repo) return;
    const handle = async (url: string | null) => {
      const link = url ? parseAuthLink(url) : null;
      if (!link) return;
      const taken = await repo.useTokens(link.accessToken, link.refreshToken);
      if (taken && link.type === 'recovery') setRecovery(true);
    };
    Linking.getInitialURL().then(handle);
    const sub = Linking.addEventListener('url', ({ url }) => handle(url));
    return () => sub.remove();
  }, [repo]);

  const redirectTo = Linking.createURL('/', {
    queryParams: emailLinkParams(Language.current),
  });

  const openSignIn = useCallback((options?: { toSignUp?: boolean }) => {
    setStartOnSignUp(Boolean(options?.toSignUp));
    setSigningIn(true);
  }, []);
  const closeSignIn = useCallback(() => setSigningIn(false), []);

  useEffect(() => {
    if (session) setSigningIn(false);
  }, [session]);

  const signIn = useCallback(
    (email: string, password: string) => repo!.signIn(email, password),
    [repo],
  );

  const signUp = useCallback(
    (email: string, password: string, firstName: string) =>
      // The name is carried in user metadata: there is no session (so no settings row to
      // write) until the email is confirmed.
      repo!.signUp(email, password, redirectTo, {
        first_name: firstName,
        app: 'tern',
        lang: Language.current,
      }),
    [repo, redirectTo],
  );

  const sendPasswordReset = useCallback(
    (email: string) => repo!.sendPasswordReset(email, redirectTo),
    [repo, redirectTo],
  );

  const updatePassword = useCallback(
    async (password: string) => {
      await repo!.updatePassword(password);
      setRecovery(false);
    },
    [repo],
  );

  const signOut = useCallback(() => repo!.signOut(), [repo]);

  const value = useMemo(
    () => ({
      loading,
      session,
      signingIn,
      passwordRecoveryPending,
      startOnSignUp,
      openSignIn,
      closeSignIn,
      signIn,
      signUp,
      sendPasswordReset,
      updatePassword,
      signOut,
    }),
    [
      loading,
      session,
      signingIn,
      passwordRecoveryPending,
      startOnSignUp,
      openSignIn,
      closeSignIn,
      signIn,
      signUp,
      sendPasswordReset,
      updatePassword,
      signOut,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Null when running on local mock data with no Supabase keys (no account). */
export function useAuth() {
  return useContext(AuthContext);
}
