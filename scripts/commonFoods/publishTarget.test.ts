import { publishTarget } from './publishTarget';

describe('publishTarget', () => {
  it('reads the app URL and the secret key', () => {
    expect(
      publishTarget({ EXPO_PUBLIC_SUPABASE_URL: 'https://app', SUPABASE_SECRET_KEY: 'secret' }),
    ).toEqual({ url: 'https://app', key: 'secret' });
  });

  it('skips blank lines left from .env.example', () => {
    expect(
      publishTarget({
        SUPABASE_URL: '',
        EXPO_PUBLIC_SUPABASE_URL: 'https://app',
        SUPABASE_SECRET_KEY: '',
        SUPABASE_SERVICE_ROLE_KEY: 'legacy',
      }),
    ).toEqual({ url: 'https://app', key: 'legacy' });
  });

  it('says what to set when the key is missing', () => {
    expect(() => publishTarget({ EXPO_PUBLIC_SUPABASE_URL: 'https://app' })).toThrow(
      'Set SUPABASE_URL and SUPABASE_SECRET_KEY.',
    );
  });
});
