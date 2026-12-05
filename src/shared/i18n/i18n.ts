import { createInstance } from 'i18next';

import { app } from './en/app';
import { auth } from './en/auth';
import { checkIn } from './en/checkIn';
import { crash } from './en/crash';
import { date } from './en/date';
import { dayNote } from './en/dayNote';
import { domain } from './en/domain';
import { food } from './en/food';
import { journey } from './en/journey';
import { logWeight } from './en/logWeight';
import { movement } from './en/movement';
import { navigation } from './en/navigation';
import { settings } from './en/settings';
import { shared } from './en/shared';
import { today } from './en/today';
import { trends } from './en/trends';
import { welcome } from './en/welcome';

const en = {
  app,
  auth,
  checkIn,
  crash,
  date,
  dayNote,
  domain,
  food,
  journey,
  logWeight,
  movement,
  navigation,
  settings,
  shared,
  today,
  trends,
  welcome,
} as const;

declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: typeof en };
  }
}

const i18n = createInstance();

// Not awaited: with the text already loaded, `t` works as soon as this file is imported.
void i18n.init({
  lng: 'en',
  fallbackLng: 'en',
  initAsync: false,
  resources: { en: { translation: en } },
  // React Native shows text as it is; escaping would turn "Ben & Jerry's" into "Ben &amp; Jerry&#39;s".
  interpolation: { escapeValue: false },
});

/** Text in the app's language: `t('trends.title')`. */
export const t = i18n.t;

export class Language {
  /** How the language writes numbers: "8,410". */
  static readonly NUMBER_LOCALE = 'en-US';
  /** Stands where a link or bold words go in a sentence: `t(key, { link: SLOT }).split(SLOT)`. */
  static readonly SLOT = '\u0000';

  /** Switches the language; text remembered in the old one is told to go. */
  static change(lng: string) {
    return i18n.changeLanguage(lng);
  }

  static onChange(listener: () => void) {
    i18n.on('languageChanged', listener);
  }
}
