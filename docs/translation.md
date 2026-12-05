# Translation

Every screen reads its words from `src/shared/i18n/en/` through `i18next`. A new language is a
second set of files with the same keys, which TypeScript checks against English.

## Adding text

1. Add it to the tab's file in `en/`, naming each value: `'{{steps}} steps'`.
2. Read it with `t('today.stepsHero.ofSteps', { steps })`. Typecheck fails if a key or name is wrong.
3. Write whole sentences. Plurals use `_one` / `_other` keys with `count`. A link or bold words
   inside a sentence are split out at `Language.SLOT`.
4. Never show a stored value: `mealWord(meal)` gives "lunch". Numbers go through `formatNumber` or
   `formatDecimal`, and dates through `shared/utils/date.ts`.
5. Common buttons (Back, Cancel, Save) are in `shared.action`.

## Before a language ships

Planned order: Spanish (Latin American), Portuguese (Brazilian), then French. Tern uses the informal
_tú_, _você_ and _tu_, and follows the phone's language, with no picker in the app.

- **Detect the language:** add `expo-localization`. It has native code, so it needs a new store
  build.
- **Plural rules:** check that Hermes has `Intl.PluralRules` on both phones. Without it French gets
  "0 jours"; add the `intl-pluralrules` polyfill if needed.
- **Still in English:** the health data consent screen, saved-meal errors, food search, portion
  labels, server errors, tern facts and stop notes.
- **Portion labels are stored** ("large egg"). Translate them on screen with a dictionary, and keep
  the stored English.
- **Auth emails** (`supabase-auth-emails`): add `lang=` to the redirect, as `app=tern` already is.
- **Outside the app:** the permission messages in `app.json` (new build), the store listings, and
  the privacy and support pages.

## Food search

- **Everyday foods:** ship a translated file of names and aliases per language, matched by id, and
  add local foods. Ciqual (France) is openly licensed; check TACO's (Brazil) terms. Spain's BEDCA has
  no terms we found.
- **Open Food Facts:** search in the app's language (`lang:`/`langs=`). Restore missing accents
  first: "pina" finds 27 products, "piña" 2,091.
- **Word rules:** singulars, filler words and dish words in `foodQuery.ts` and `foodRanking.ts`
  become per language. `normalizeText` should turn "œ" into "oe"; today "œufs" becomes "ufs".
- **USDA** search is English only, so it's off in other languages.

## Voice

Translate what a line means, not word for word: gentle, specific, never scolding (see `design.md`).
Agree a glossary first (waypoint, streak, freeze, rest day) and avoid gendered words. A native
speaker reviews the whole app, especially food, weight and the privacy policy. Check small phones,
since these languages run longer than English.
