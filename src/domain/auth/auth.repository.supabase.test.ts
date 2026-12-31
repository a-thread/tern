import type { SupabaseClient } from '@supabase/supabase-js';

import { createSupabaseAuthRepository } from './auth.repository.supabase';

const repoWith = (auth: object) =>
  createSupabaseAuthRepository({ auth } as unknown as SupabaseClient);

const refused = new Error('refused');
const answers = (error: Error | null) => jest.fn(async () => ({ error }));

describe('createSupabaseAuthRepository', () => {
  it('rejects with the server’s error', async () => {
    const repo = repoWith({
      signInWithPassword: answers(refused),
      signUp: answers(refused),
      resetPasswordForEmail: answers(refused),
      updateUser: answers(refused),
      // Offline: the session stays, so the screen has to say it didn't log out.
      signOut: answers(refused),
    });
    await expect(repo.signIn('a@b.co', 'pw')).rejects.toBe(refused);
    await expect(repo.signUp('a@b.co', 'pw', 'tern://', {})).rejects.toBe(
      refused,
    );
    await expect(repo.sendPasswordReset('a@b.co', 'tern://')).rejects.toBe(
      refused,
    );
    await expect(repo.updatePassword('pw')).rejects.toBe(refused);
    await expect(repo.signOut()).rejects.toBe(refused);
  });

  it('sends the sign-up’s redirect and name', async () => {
    const signUp = answers(null);
    await repoWith({ signUp }).signUp('a@b.co', 'pw', 'tern://', {
      first_name: 'Maya',
    });
    expect(signUp).toHaveBeenCalledWith({
      email: 'a@b.co',
      password: 'pw',
      options: { emailRedirectTo: 'tern://', data: { first_name: 'Maya' } },
    });
  });

  it('says whether an email link’s tokens were taken', async () => {
    const taken = repoWith({ setSession: answers(null) });
    const stale = repoWith({ setSession: answers(refused) });
    expect(await taken.useTokens('a', 'r')).toBe(true);
    expect(await stale.useTokens('a', 'r')).toBe(false);
  });

  it('flags the change a password-reset link makes', () => {
    let emit = (_event: string, _session: null) => {};
    const unsubscribe = jest.fn();
    const listener = jest.fn();
    const stop = repoWith({
      onAuthStateChange: (next: typeof emit) => {
        emit = next;
        return { data: { subscription: { unsubscribe } } };
      },
    }).onChange(listener);
    emit('PASSWORD_RECOVERY', null);
    emit('SIGNED_IN', null);
    expect(listener.mock.calls).toEqual([
      [null, true],
      [null, false],
    ]);
    stop();
    expect(unsubscribe).toHaveBeenCalled();
  });
});
