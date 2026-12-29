import type { SupabaseClient } from '@supabase/supabase-js';

import type { AuthRepository } from './auth.repository';

export function createSupabaseAuthRepository(
  client: SupabaseClient,
): AuthRepository {
  const check = ({ error }: { error: unknown }) => {
    if (error) throw error;
  };
  return {
    session: async () => (await client.auth.getSession()).data.session,
    onChange(listener) {
      const { data } = client.auth.onAuthStateChange((event, session) =>
        listener(session, event === 'PASSWORD_RECOVERY'),
      );
      return () => data.subscription.unsubscribe();
    },
    useTokens: async (accessToken, refreshToken) => {
      const { error } = await client.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
      return !error;
    },
    signIn: async (email, password) =>
      check(await client.auth.signInWithPassword({ email, password })),
    signUp: async (email, password, redirectTo, metadata) =>
      check(
        await client.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: redirectTo, data: metadata },
        }),
      ),
    sendPasswordReset: async (email, redirectTo) =>
      check(await client.auth.resetPasswordForEmail(email, { redirectTo })),
    updatePassword: async (password) =>
      check(await client.auth.updateUser({ password })),
    signOut: async () => {
      await client.auth.signOut();
    },
  };
}
