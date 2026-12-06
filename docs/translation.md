# Translation

Tern speaks English, Latin American Spanish (_tú_) and Brazilian Portuguese (_você_), and follows the
phone's language (iOS and Android 13+ can set it per app); anything else gets English. Every screen
reads its words from `src/shared/i18n/en/` through `i18next`, and `es/` and `pt/` are typed against
it, so a missing or extra key fails typecheck. Tern reloads when the phone's language changes.

## Adding text

1. Add it to the tab's file in `en/`, naming each value: `'{{steps}} steps'`.
2. Read it with `t('today.stepsHero.ofSteps', { steps })`. Typecheck fails if a key or name is wrong.
3. Add the same key to `es/` and `pt/`. Typecheck fails until you do.
4. Write whole sentences. Plurals use `_one` / `_other` keys with `count`. A link or bold words
   inside a sentence are split out at `Language.SLOT`.
5. Never show a stored value: `mealWord(meal)` gives "lunch". Numbers go through `formatNumber` or
   `formatDecimal`, and dates through `shared/utils/date.ts` (Portuguese uses a 24-hour clock).
6. Common buttons (Back, Cancel, Save) are in `shared.action`.

Tern facts and route stops have their own lists, `ternFacts.ts` and `routeStops.ts` per language. A
test keeps them the same length and order as the English.

## Server text

- **Auth emails** come from the `send-auth-email` hook in the sibling `supabase-auth-emails`
  repository, which writes Tern's in English, Spanish or Portuguese. Tern adds `lang=` to every
  email link beside `app=tern` (`emailLinkParams`) and saves `lang` on a new account.
- **Server errors** are English, so they never reach the screen. `serverErrorMessage` maps the
  known ones (Supabase Auth's error codes, an unreachable server) to `auth.serverError`, and
  anything else shows the screen's own translated fallback. A new form that shows a server
  error goes through `useSubmit` or `serverErrorMessage`, never `error.message`.
- The `plus` and `report-email` functions' replies never reach a person: the app only checks
  whether `plus` answered, and report emails go to Tern's own inbox.

## Glossary

| English             | Spanish                       | Portuguese                        |
| ------------------- | ----------------------------- | --------------------------------- |
| waypoints           | puntos de ruta                | pontos de rota                    |
| streak / freeze     | racha / protector de racha    | sequência / protetor de sequência |
| rest day / goal day | día de descanso / día de meta | dia de descanso / dia de meta     |
| ternary             | terna                         | bando                             |
| Journey             | Viaje                         | Jornada                           |
| Apple Health        | Salud                         | Saúde                             |

Translations avoid gendered words about the person, and never judge food, weight or the body.

## Still to do

- **A native speaker reads both languages** in the app, especially food, weight and consent.
- **Check on phones:** longer words on small screens, and plurals.
- **Food search:** the everyday foods list is English. Ship translated names and aliases per language,
  matched by id; search Open Food Facts in the app's language, restoring missing accents first ("pina"
  finds 27 products, "piña" 2,091); make singulars and filler words per language. USDA is English
  only. Portion labels are stored ("large egg"), so translate them on screen with a dictionary.
- **Outside the app:** store listings, and the privacy and support pages (the privacy policy needs a
  careful translation).
