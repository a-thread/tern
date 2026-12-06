import { emailLinkParams, parseAuthLink } from './authUrl';
import { Lang } from '@shared/i18n/i18n';

describe('parseAuthLink', () => {
  it('reads tokens and type from the fragment', () => {
    expect(
      parseAuthLink('tern://#access_token=aaa&refresh_token=bbb&type=recovery'),
    ).toEqual({ accessToken: 'aaa', refreshToken: 'bbb', type: 'recovery' });
  });

  it('works with an Expo Go dev URL', () => {
    expect(
      parseAuthLink(
        'exp://192.168.1.5:8081/--/#access_token=a&refresh_token=b&type=signup',
      ),
    ).toMatchObject({ accessToken: 'a', type: 'signup' });
  });

  it('ignores URLs without both tokens', () => {
    expect(parseAuthLink('tern://home')).toBeNull();
    expect(parseAuthLink('tern://#access_token=a')).toBeNull();
  });
});

describe('emailLinkParams', () => {
  it('names Tern and the language for the email hook', () => {
    expect(emailLinkParams(Lang.Es)).toEqual({ app: 'tern', lang: 'es' });
    expect(emailLinkParams(Lang.Pt)).toEqual({ app: 'tern', lang: 'pt' });
    expect(emailLinkParams(Lang.En)).toEqual({ app: 'tern', lang: 'en' });
  });
});
