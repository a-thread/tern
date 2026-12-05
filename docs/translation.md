# Translation

Tern launches in English. Spanish, Portuguese and French come after the first release. This is
the plan for getting there in small PRs, with English unchanged until a language ships.

## Choices

| Choice             | Decided                                                                       |
| ------------------ | ----------------------------------------------------------------------------- |
| Library            | `i18next`                                                                     |
| First tab          | Trends: the smallest tab, with plurals, numbers and accessibility labels      |
| Order of languages | Spanish, then Portuguese, then French                                         |
| Regions            | Latin American Spanish, Brazilian Portuguese, one French for every country    |
| How Tern speaks    | Informal: _tú_, _você_, _tu_                                                  |
| Choosing language  | Follows the phone (iOS and Android 13+ can set it per app). No picker in Tern |

## Library

`i18next` is plain JavaScript, so adding it needs no new native build. A trial with this
project's TypeScript showed that a misspelled key, or a missing or misnamed value, fails
`npm run typecheck`.

- **No `react-i18next` yet.** The language is set once at launch, so a plain `t()` works in
  components, `models/` files, constants, reminders and the crash screen alike. Where a link or bold
  words sit inside a sentence, the sentence stays whole and is split at `Language.SLOT`.
- **`expo-localization` waits for Spanish.** It reads the phone's language but has native code, so
  it changes the update fingerprint and needs a new store build.
- **Plurals.** i18next uses the phone's own plural rules, and falls back to "1 or everything else"
  without them. That fallback is right for English and wrong for French ("0 jour"). Sources
  disagree on whether Hermes has the rules, so check on both phones before French ships and add
  the `intl-pluralrules` polyfill if it doesn't.

Considered and not chosen: Lingui (needs a build step and macros) and `i18n-js` (weaker typing).

## How text is stored

```
src/shared/i18n/
  i18n.ts            sets up i18next, exports t()
  formatNumber.ts    numbers as the language writes them
  en/trends.ts       one file per tab, plus date, domain and shared
  es/trends.ts       later: same keys, checked against English by TypeScript
```

The files sit together, not in each tab's folder, because the setup has to load all of them and
`shared/` can't import a tab.

- **Whole sentences, never pieces.** Each case is its own sentence.
- **Plurals** use `_one` and `_other` keys, with `count`.
- **Stored values** never show. `mealWord(meal)` gives the word for a sentence ("Log lunch").
- **Tests keep checking the English words**, which is how we know English didn't change.

## Adding text

1. Add it to the tab's file in `en/`, with a name for each value: `'{{steps}} steps'`.
2. Read it with `t('today.stepsHero.ofSteps', { steps })`. Typecheck fails if a name doesn't match.
3. Buttons every sheet has (Cancel, Save, Back) are in `shared.action`.

## Where it stands

Done: every tab, setup, sign-in, reminders, dates and numbers read from the language files.

Still in the code, in English:

- **The health data consent screen**, the saved-meal error messages and food search, which had other
  changes in progress.
- **Portion labels** ("large egg", "serving"), because they're stored. See below.
- **Tern facts and stop notes**, already in files of their own. A translation is a second list.

Next: food search, then Spanish, Portuguese and French, each with its store listing.

Sentences that reuse a label in lower case (`Remove {{dayLabel}}’s note`) work in these three languages
only with care over articles and gender. Give such a sentence its own key per case when it doesn't.

## The parts that aren't simple text

**Dates.** Month and weekday names, and the order they go in ("Saturday, Sep 13" → "sábado, 13
sep"), are in `en/date.ts`. Using our own names
rather than the phone's keeps English exactly as it is. `formatLoggedAt` also needs a 24-hour
clock for French and Portuguese.

**Numbers.** `formatNumber()` and `formatDecimal()` write them the way the language does ("8,410", "78,2 kg"). Typing a comma as the decimal already works. For English this changes one
thing: a phone set to a region like Germany will show "8,410" everywhere.

**Stored values stay English.** `Meal`, `Activity`, moods, units and route stops are saved as ids,
so only their labels are translated. Portions are harder because the label _is_ the stored value:

- "large egg" stays in the database, and a dictionary (954 labels in the everyday foods list)
  turns it into "huevo grande" / "huevos grandes" on screen. A label with no translation, or one
  the person typed, is shown as it is.
- `serving_label` holds finished English ("2 large eggs (100 g)"). It keeps being written in
  English; the app shows the text built from `measure` instead when there is one.

**Reminders** are scheduled up to 14 days ahead, so their words are fixed when scheduled. They're
rescheduled on every launch, which covers a change of language. The rotating messages are
rewritten per language rather than translated one by one.

**Tern facts and stop notes** are the most text: about 225 facts and the notes for both routes.
Each translated list must match the English one in length and order (a test checks), since the
fact of the day is picked by position. Measurements lead with kilometres.

**Errors from the server** are shown in English as they arrive (`useSubmit`). Known ones get
translated by code; anything else uses the screen's own message.

**Auth emails** live in the separate `supabase-auth-emails` repo, shared with two other apps. Tern
already adds `app=tern` to its redirect link; it would add `lang=es` the same way, and the email
function would pick its words from that, with English as the default. Reports sent by
`supabase/functions/report-email` are for us and stay English.

**Outside the app's code:** the camera and Apple Health permission messages in `app.json` (needs a
new build), the store listings, and the privacy, support and deletion pages.

## Food search

Three things are English today: the everyday foods list, the Open Food Facts filter, and the word
rules. Each language gets its own version of all three.

**Everyday foods.** Translate the existing list of about 3,000 foods rather than replace it. It
keeps the nutrition, portions, ranking and NOVA types we already have.

- The list ships inside the app (`commonFoods.json`), because people without an account can't read
  the one on the server. Translations ship the same way: one file per language with each food's
  name, detail and aliases, matched by id.
- Aliases cover regional words (_papa_ and _patata_, _palta_ and _aguacate_).
- Local foods the USDA lacks (_arepa_, _pão de queijo_) are added as new rows. France's Ciqual
  table is under an open licence. Brazil's TACO allows reuse with credit, which should be
  confirmed. We found no terms for Spain's BEDCA, so don't use it until we have.
- English names are searched only when fewer than three foods match, so "pan" finds bread first.

**Open Food Facts.** `lang:en` and `langs=en` follow the app's language. Trial searches returned
good matches in all three languages, but accents matter:

| Typed         | Products | Typed            | Products |
| ------------- | -------- | ---------------- | -------- |
| piña          | 2,091    | pina             | 27       |
| pão de queijo | 169      | pao de queijo    | 21       |
| œufs          | 3,364    | oeufs            | 6,292    |

People often skip accents, so before sending a search, Tern restores them from the everyday foods
list ("pina" → "piña") and writes "œ" as "oe". Portuguese has far fewer products than the others
("leite" 1,806, "leche" 7,407), so its everyday foods list matters most.

**Word rules.** `singular`, `pluralize`, the dish words in `foodRanking.ts`, and the filler words and
possessives in `foodQuery.ts` become one small set of rules per language (_de_, _com_ and _du_ are
fillers too). Singulars only have to turn
both the search and the food's name into the same thing, not into a correct word: "limones" and
"limón" → "limon". Each language gets a table of test searches. `normalizeText` also needs "œ" →
"oe"; today "œufs" becomes "ufs".

**USDA live search** understands only English, so it's off in other languages.

## Translating in Tern's voice

Translations are written from what a line is trying to say, not word by word, following
`design.md` and the store listing: gentle, specific, never scolding.

- A short glossary per language settles the recurring words first: waypoint, streak, freeze, rest
  day, showing up.
- Avoid words that assume someone's gender ("¿Listo?" → "¿Empezamos?").
- A native speaker reads the whole app before that language ships. Text about food, weight and
  health, and the privacy policy, needs the closest look.
- Spanish, Portuguese and French often run longer than English, so check small phones and large
  text.
