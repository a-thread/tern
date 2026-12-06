type Locale = { languageTag: string; languageCode: string | null };

let mockLocales: Locale[] = [];

jest.mock('expo-localization', () => ({ getLocales: () => mockLocales }));

const locale = (languageTag: string): Locale => ({
  languageTag,
  languageCode: languageTag.split('-')[0],
});

/** Loads i18n fresh, as at launch, with the phone set to these languages. */
function launchWith(...tags: string[]) {
  mockLocales = tags.map(locale);
  let loaded!: typeof import('./i18n');
  jest.isolateModules(() => {
    // A fresh copy per launch, so it reads the phone's languages again.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    loaded = require('./i18n');
  });
  return loaded;
}

describe('the language at launch', () => {
  it('takes the first phone language Tern speaks, with its region’s numbers', () => {
    const { Language, Lang } = launchWith('fr-FR', 'es-MX', 'en-US');
    expect(Language.current).toBe(Lang.Es);
    expect(Language.NUMBER_LOCALE).toBe('es-MX');
  });

  it('writes numbers the language’s way when the phone gives no region', () => {
    const { Language, Lang } = launchWith('pt');
    expect(Language.current).toBe(Lang.Pt);
    expect(Language.NUMBER_LOCALE).toBe('pt-BR');
  });

  it('keeps European Portuguese and Spanish in their own number style', () => {
    expect(launchWith('pt-PT').Language.NUMBER_LOCALE).toBe('pt-PT');
    expect(launchWith('es-ES').Language.NUMBER_LOCALE).toBe('es-ES');
  });

  it('falls back to English, with one number style, for anything else', () => {
    const { Language, Lang } = launchWith('fr-FR', 'de-DE');
    expect(Language.current).toBe(Lang.En);
    expect(Language.NUMBER_LOCALE).toBe('en-US');
    expect(launchWith('en-GB').Language.NUMBER_LOCALE).toBe('en-US');
  });

  it('falls back to English when the phone lists no languages', () => {
    const { Language, Lang } = launchWith();
    expect(Language.current).toBe(Lang.En);
  });
});

describe('Language.phoneChanged', () => {
  it('notices a new language or region, and nothing else', () => {
    const { Language } = launchWith('es-MX');
    expect(Language.phoneChanged()).toBe(false);
    mockLocales = [locale('es-MX'), locale('fr-FR')];
    expect(Language.phoneChanged()).toBe(false);
    mockLocales = [locale('es-AR')];
    expect(Language.phoneChanged()).toBe(true);
    mockLocales = [locale('pt-BR')];
    expect(Language.phoneChanged()).toBe(true);
  });
});
