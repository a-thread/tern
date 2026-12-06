import 'intl-pluralrules';
import { createInstance } from 'i18next';

import { en, resources } from './resources';

declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: typeof en };
  }
}

/** The languages Tern speaks; anything else gets English. */
export enum Lang {
  En = 'en',
  Es = 'es',
  Pt = 'pt',
}

/** How each language writes numbers when the phone's region doesn't say: Latin American Spanish, Brazilian Portuguese. */
const NUMBERS: Record<Lang, string> = {
  [Lang.En]: 'en-US',
  [Lang.Es]: 'es-419',
  [Lang.Pt]: 'pt-BR',
};

/** The phone's languages, most preferred first; none where there's no phone (build scripts). */
function phoneLocales(): {
  languageTag: string;
  languageCode: string | null;
}[] {
  try {
    // Required here, not imported: in plain Node the native module isn't there and importing it throws.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('expo-localization').getLocales();
  } catch {
    return [];
  }
}

/** The phone's first language Tern speaks, and its region's way of writing numbers. */
function phoneLanguage(): { lang: Lang; numbers: string } {
  for (const locale of phoneLocales()) {
    const lang = Object.values(Lang).find((l) => l === locale.languageCode);
    if (!lang) continue;
    // English keeps one style everywhere; other languages follow the region ("es-MX", "es-AR").
    const numbers =
      lang !== Lang.En && locale.languageTag.startsWith(`${lang}-`)
        ? locale.languageTag
        : NUMBERS[lang];
    return { lang, numbers };
  }
  return { lang: Lang.En, numbers: NUMBERS[Lang.En] };
}

const phone = phoneLanguage();
const i18n = createInstance();

// Not awaited: with the text already loaded, `t` works as soon as this file is imported.
void i18n.init({
  lng: phone.lang,
  fallbackLng: Lang.En,
  initAsync: false,
  resources,
  // React Native shows text as it is; escaping would turn "Ben & Jerry's" into "Ben &amp; Jerry&#39;s".
  interpolation: { escapeValue: false },
});

/** Text in the app's language: `t('trends.title')`. */
export const t = i18n.t;

export class Language {
  private static numbers = phone.numbers;

  /** How the language writes numbers: "8,410", or "8.410" in Brazil. */
  static get NUMBER_LOCALE() {
    return Language.numbers;
  }

  /** Stands where a link or bold words go in a sentence: `t(key, { link: SLOT }).split(SLOT)`. */
  static readonly SLOT = '\u0000';

  static get current(): Lang {
    return i18n.language as Lang;
  }

  /** Whether the phone's language or region changed since launch, while Tern was in the background. */
  static phoneChanged(): boolean {
    const now = phoneLanguage();
    return now.lang !== Language.current || now.numbers !== Language.numbers;
  }

  /**
   * Switches the language, for tests. The app reloads instead (`useLanguageReload`), since text
   * read when a file loads (route stops, weekday letters) only changes on a fresh start.
   */
  static change(lng: Lang) {
    Language.numbers = NUMBERS[lng];
    return i18n.changeLanguage(lng);
  }

  static onChange(listener: () => void) {
    i18n.on('languageChanged', listener);
  }
}
