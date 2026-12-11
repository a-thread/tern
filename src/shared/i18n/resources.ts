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
import { sleep } from './en/sleep';
import { today } from './en/today';
import { trends } from './en/trends';
import { welcome } from './en/welcome';
import { app as esApp } from './es/app';
import { auth as esAuth } from './es/auth';
import { checkIn as esCheckIn } from './es/checkIn';
import { crash as esCrash } from './es/crash';
import { date as esDate } from './es/date';
import { dayNote as esDayNote } from './es/dayNote';
import { domain as esDomain } from './es/domain';
import { food as esFood } from './es/food';
import { journey as esJourney } from './es/journey';
import { logWeight as esLogWeight } from './es/logWeight';
import { movement as esMovement } from './es/movement';
import { navigation as esNavigation } from './es/navigation';
import { settings as esSettings } from './es/settings';
import { shared as esShared } from './es/shared';
import { sleep as esSleep } from './es/sleep';
import { today as esToday } from './es/today';
import { trends as esTrends } from './es/trends';
import { welcome as esWelcome } from './es/welcome';
import { app as ptApp } from './pt/app';
import { auth as ptAuth } from './pt/auth';
import { checkIn as ptCheckIn } from './pt/checkIn';
import { crash as ptCrash } from './pt/crash';
import { date as ptDate } from './pt/date';
import { dayNote as ptDayNote } from './pt/dayNote';
import { domain as ptDomain } from './pt/domain';
import { food as ptFood } from './pt/food';
import { journey as ptJourney } from './pt/journey';
import { logWeight as ptLogWeight } from './pt/logWeight';
import { movement as ptMovement } from './pt/movement';
import { navigation as ptNavigation } from './pt/navigation';
import { settings as ptSettings } from './pt/settings';
import { shared as ptShared } from './pt/shared';
import { sleep as ptSleep } from './pt/sleep';
import { today as ptToday } from './pt/today';
import { trends as ptTrends } from './pt/trends';
import { welcome as ptWelcome } from './pt/welcome';

/** English is what every other language is checked against. */
export const en = {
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
  sleep,
  today,
  trends,
  welcome,
} as const;

/** Every language Tern speaks. */
export const resources = {
  en: { translation: en },
  es: {
    translation: {
      app: esApp,
      auth: esAuth,
      checkIn: esCheckIn,
      crash: esCrash,
      date: esDate,
      dayNote: esDayNote,
      domain: esDomain,
      food: esFood,
      journey: esJourney,
      logWeight: esLogWeight,
      movement: esMovement,
      navigation: esNavigation,
      settings: esSettings,
      shared: esShared,
      sleep: esSleep,
      today: esToday,
      trends: esTrends,
      welcome: esWelcome,
    },
  },
  pt: {
    translation: {
      app: ptApp,
      auth: ptAuth,
      checkIn: ptCheckIn,
      crash: ptCrash,
      date: ptDate,
      dayNote: ptDayNote,
      domain: ptDomain,
      food: ptFood,
      journey: ptJourney,
      logWeight: ptLogWeight,
      movement: ptMovement,
      navigation: ptNavigation,
      settings: ptSettings,
      shared: ptShared,
      sleep: ptSleep,
      today: ptToday,
      trends: ptTrends,
      welcome: ptWelcome,
    },
  },
};
