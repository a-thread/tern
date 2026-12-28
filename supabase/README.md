# Tern backend

Tern stores its data in Supabase, in a dedicated `tern` schema, so it can share
a project (and its login) with other apps without touching their `public`
tables. With no keys configured, the app runs on local mock data instead.

## Setup

1. **Run the migrations.** Every file in [`migrations/`](migrations/), in filename
   order, through _SQL Editor_ in the Supabase dashboard. They're cumulative: a new
   project needs all of them, an existing one needs whatever is newer than its last.
   `supabase db push` works for a new, empty project, but **never use it on the live
   one**: its tables weren't made with it, so it would run every migration again. Two
   are worth knowing before you run them.
   [`20260926000000_skipped_meals_and_ledger_checks.sql`](migrations/20260926000000_skipped_meals_and_ledger_checks.sql)
   adds the `skipped_meals` table the Food tab reads on **every** load — without
   it a day's food comes back empty instead of failing, which reads as data loss.
   [`20260927000000_prelaunch_reset.sql`](migrations/20260927000000_prelaunch_reset.sql)
   **deletes every waypoint and rest day** and drops the seeded goal weight; it is
   only ever what you want before launch.
2. **Expose the schema.** _Project Settings → API → Exposed schemas_ → add `tern`.
   Without this, every request fails with "schema must be one of…".
3. **Add keys.** Copy `.env.example` to `.env` and fill in the project URL and
   the `anon` key (_Project Settings → API_). The anon key is safe to ship in
   the app; row-level security is what protects the data. Never put the
   `service_role` key in `.env`.
4. **Email confirmation.** If the project has _Confirm email_ on, new accounts
   must confirm before signing in (the sign-up screen says so). Turn it off
   under _Authentication → Providers → Email_ while developing if you like.
5. **Allow the app's email links.** Confirmation and password-reset emails open
   the app through a deep link. Under _Authentication → URL Configuration →
   Redirect URLs_ add `tern://**` (a built app) and `exp://**` (Expo Go
   during development). These are additive, so other apps sharing the project
   (e.g. Lichen's web URL) are unaffected. Without them the links fall back to
   the project's Site URL instead of opening Tern.
6. Restart Expo with `npx expo start --clear` so the new env vars are picked up.
7. **Tern Plus** (before shipping a build with it). See [Tern Plus](#tern-plus) below.
8. **Health data consent:** run
   [`20261122000000_health_consent.sql`](migrations/20261122000000_health_consent.sql)
   before shipping a build that asks for it. Without the table, agreeing fails and the
   account stays on the phone.

## Tern Plus

[`20261023000000_plus_entitlements.sql`](migrations/20261023000000_plus_entitlements.sql)
makes an account writable only while it has Plus. Reading and deleting stay open. **Once
it runs, no account can save anything until it has a `tern.entitlements` row**, so set up
the function first and grant anyone who should keep access (below).

1. **Deploy the function** (Supabase CLI, logged in and linked to the project):

   ```powershell
   supabase functions deploy plus --no-verify-jwt
   ```

   `--no-verify-jwt` because RevenueCat sends no Supabase token; the function checks the
   app's token itself and RevenueCat's shared secret.
2. **Set its secrets:** a long random string for the webhook, and RevenueCat's **secret** API
   key (_Project settings → API keys_, starts `sk_`; never put it in the app).

   ```powershell
   supabase secrets set REVENUECAT_WEBHOOK_SECRET="<random string>" REVENUECAT_SECRET_KEY=sk_...
   ```

3. **Point RevenueCat at it:** _Integrations → Webhooks → Add_, URL
   `https://<project-ref>.supabase.co/functions/v1/plus`, and the same random string as the
   _Authorization header value_. Send a test event; the function answers `ok`.
4. **Run the migration.**
5. **Grant by hand** anyone RevenueCat has no purchase for, such as accounts made before Plus.
   A manual row has no expiry and the function never changes it.

   ```sql
   -- One account:
   insert into tern.entitlements (user_id, source) values ('<user id>', 'manual');
   -- Every account that exists today (grandfathering):
   insert into tern.entitlements (user_id, source)
   select id, 'manual' from auth.users on conflict do nothing;
   ```

   Take a grant back with `delete from tern.entitlements where user_id = '<user id>';`.

## Food search

The `food-search` function holds the USDA FoodData Central key and caches USDA's answers for
everyone ([`20261212000000_food_search_cache.sql`](migrations/20261212000000_food_search_cache.sql)).
It is public, since people without accounts search too: it takes only a search or a food id,
and asks USDA at most 900 times an hour.

1. **Run the migration** in the SQL Editor (it needs `pg_cron`, which it turns on). Never
   `supabase db push` on the live project.
2. **Set the key and deploy** (a free key from https://fdc.nal.usda.gov/api-key-signup.html;
   use a new one, not the one built into released apps, so the two don't share a limit):

   ```powershell
   supabase secrets set USDA_API_KEY="<key>"
   supabase functions deploy food-search --no-verify-jwt
   ```

3. **Test it:**

   ```powershell
   Invoke-RestMethod -Method Post -Uri "https://<project-ref>.supabase.co/functions/v1/food-search" `
     -ContentType 'application/json' -Body '{"query":"apple"}'
   ```

   Then `select key, fetched_at from tern.food_search_cache;` should show `search:apple`.

The app uses the function whenever it has Supabase keys. If the function is missing or failing
and the build has `EXPO_PUBLIC_USDA_API_KEY`, it asks USDA directly. Once the function is live,
new builds can leave that key out; until then they need it for everyday-food search.

A cached row is the search text or food id and USDA's answer, with no account, address or
device. It is asked for again after 30 days (the old answer is served if USDA can't be
reached) and deleted after 90; only the newest 20,000 rows are kept.

## Reports

Reporting a ternary recipe or member name saves a row in `tern.ternary_reports`, and
[`20261202000000_report_email.sql`](migrations/20261202000000_report_email.sql) emails each one
as it comes in, through the `report-email` function and [Resend](https://resend.com). Until
the two Vault secrets below exist, reports are saved and nothing is sent.

1. **Resend:** make an API key, and verify the domain you'll send from.
2. **Deploy the function and set its secrets** (pick a long random string for the secret):

   ```powershell
   supabase functions deploy report-email --no-verify-jwt
   supabase secrets set REPORT_EMAIL_SECRET="<random string>" RESEND_API_KEY=re_... REPORT_EMAIL_TO="<your inbox>" REPORT_EMAIL_FROM="Tern <reports@your-domain>"
   ```

3. **Run the migration**, then tell the trigger where to send, in the SQL Editor:

   ```sql
   select vault.create_secret('https://<project-ref>.supabase.co/functions/v1/report-email', 'tern_report_email_url');
   select vault.create_secret('<the same random string>', 'tern_report_email_secret');
   ```

4. **Test it** with a report from the app. If no email arrives, `select * from net._http_response
   order by created desc limit 5;` shows what the function answered, and its logs say why.

## Auth emails

Auth emails (confirm, reset, …) for every app in this Supabase project are sent by the
`send-auth-email` hook in the sibling `supabase-auth-emails` repository, in each app's
branding; its README covers setup. Tern's part is the `app=tern` and `lang=` it adds to every
email link (`AuthContext`) and the `app: 'tern'` and `lang` it saves on a new account, which is
how the hook knows an email is Tern's and which language to write it in.

## What's stored

| Table                  | Contents                                                               |
| ---------------------- | ---------------------------------------------------------------------- |
| `tern.settings`        | one row per user; the whole settings object as `jsonb`                 |
| `tern.food_entries`    | each logged food, by day and meal                                      |
| `tern.skipped_meals`   | core meals marked "nothing today" (one row per day and meal)           |
| `tern.weight_entries`  | each weigh-in, in pounds (kg is a display setting)                     |
| `tern.skipped_weigh_ins` | days marked "not weighing in" (one row per day)                     |
| `tern.waypoint_events` | the waypoints ledger: one row per award                                |
| `tern.rest_days`       | the days you chose to rest (one row per day)                           |
| `tern.unwell_days`       | the days you marked as unwell (one row per day; a week back to three days ahead). Never read by friends or ternary features |
| `tern.saved_meals`     | named groups of foods you saved (a snapshot of the items and portions) |
| `tern.medication_doses` | which medications were taken on which day (the medications themselves live in settings) |
| `tern.mood_checkins`  | one mood and stress check-in (each 1 to 10) per day                 |
| `tern.meal_checkins`  | how a meal sat: fullness and feeling (each 1 to 5) and an optional note, one per day and meal |
| `tern.day_notes`      | a free-text note per day (up to 500 characters; today or yesterday only) |
| `tern.water_entries`   | each drink logged, in fluid ounces (ml is a display choice), by day  |
| `tern.movement_entries` | movement logged by hand: activity, minutes, optional effort and distance, by day (today or yesterday only). The list of activities lives in the app; the table only checks an id is lowercase letters and underscores. Health Connect workouts are read on the phone, not stored |
| `tern.common_foods`    | the shared common-foods list search uses (read-only; published by `scripts/publishCommonFoods.ts`) |
| `tern.food_search_cache` | USDA answers by search text or food id, shared by everyone, nothing about who asked (server only) |
| `tern.usda_calls`      | how many times USDA was asked each hour (server only)                  |

A person's tables are row-level-secured to `auth.uid()`; signed-out (`anon`) requests
get nothing.

## Waypoints ledger

Waypoints are earned for behavior only. `waypoint_events.source` is restricted
to the sources in `WaypointRules` (`src/domain/waypoints/models/waypoint.ts`), each worth
fixed points except streak milestones; the newest migration with
`waypoint_events_points_check` lists them. There
is at most one award per source per day (so awarding is idempotent), and taking
one back deletes its row. A row can only be written for the day it happened —
within a day of UTC now, which covers every time zone's "today". The total is
the `tern.waypoint_totals` view (the sum of a user's events).

## Steps from Health Connect

Steps are read on the device, not stored on the server — there is no steps table. In
local (no-keys) mode and the guest preview the app shows sample steps. With an account
and no step source, steps stay at zero and no step waypoints are awarded, because sample
data would earn a real account waypoints it didn't earn. The one exception is
`EXPO_PUBLIC_SAMPLE_STEPS=1` in a local `.env`, for screenshots of a demo account seeded
with [`seed-demo.sql`](seed-demo.sql); it is never set in an EAS build.

Turning Health Connect on, what's already configured and what Google Play reviews:
[docs/health-connect.md](../docs/health-connect.md).

## Rest days and the streak

You choose rest days from Today ("Take today as a rest day"), within the weekly
allowance in Settings → Rest days. With auto-detect on, any _past_ day under the
goal reads as a rest day while the week's allowance lasts (chosen days first),
from the first day Tern has steps for; that includes a day with no steps at all.
A rest day holds the streak without adding to it. Taking one earns the rest
waypoints; undoing it takes them back quietly. A day the allowance can't cover
uses a streak freeze if one is held.

## Reminders

Local notifications only, no server involved, scheduled on the device
([src/domain/settings/reminders.ts](../src/domain/settings/reminders.ts),
[streakAlertSync.ts](../src/domain/settings/streakAlertSync.ts),
[reminderPlan.ts](../src/domain/settings/models/reminderPlan.ts)): meals (12:30 pm and
7:00 pm), a weigh-in (Sundays at 8:00 am, or daily), water, a mood check-in, each
medication, and streak reminders (an evening heads-up while today's goal is open, and a
morning note when a freeze covered a day). Each fires only while its feature is tracked.
They're rescheduled whenever the app syncs, so a reminder goes quiet once what it's for
is done that day, and every one except medication goes quiet on a rest day. A new install
doesn't ask for notification permission until a reminder is chosen.

## Your data

Everyone gets Settings → _Your data_. **Export my data** saves a JSON copy (weights in
pounds) of what's on the phone: to a folder you choose on Android, through the share sheet on
iPhone. **Delete my data** erases the phone's log, and for a signed-in account every `tern.*`
row too, then signs you out, keeping the login.
**Delete my account** removes the login too, through the `tern.delete_my_account()`
function (`20260922000000_delete_account.sql`; run it in the SQL Editor). The public
instructions Google Play asks for are at `docs/delete-account/` (https://purlieus.dev/tern/delete-account/).

**Restore from a file** adds an export's rows to the phone's database, keeping anything
already there and skipping rows that don't fit. With Tern Plus they then reach the account
by sync, as does a phone's log when someone first takes out Plus: `tern.sync_push`
(`20261129000000_phone_first_sync.sql`) lets the "only today" triggers stand aside so past
days can come in. Run that migration before shipping, or nothing syncs.

The app no longer calls `tern.import_my_data(copy jsonb)`, which restored straight into the
account. It stays in the database for older versions, and `dataTables.test.ts` still checks
that its newest definition reads every data table.

## Step goal

Changing the step goal applies from that day on (`stepGoalHistory` in your
settings). Past days keep the goal they were judged against, so raising the
goal never breaks an existing streak. With "Suggest adjustments" on, Settings →
Step goal may offer a gentler or slightly higher goal based on the last 30 days;
it is only ever a suggestion.

## Releasing

- **App identity:** `com.purlieus.tern` in `app.json` (Android `package`, iOS
  `bundleIdentifier`), Expo owner `purlieus-systems`. It has shipped, so it is
  fixed now — Google Play ties the listing to it.
- **Icon and splash:** generated from the Tern mark into `assets/` (icon,
  adaptive icon, splash, notification icon). Replace them if you have final art.
- **Builds:** `eas.json` has `development` and `production` profiles. The Supabase URL and anon key come from `.env` locally;
  for EAS builds add them as EAS environment variables
  (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, and `EXPO_PUBLIC_USDA_API_KEY` for everyday-food search), since `.env` is not committed.
- **Privacy policy:** [docs/privacy/index.html](../docs/privacy/index.html) tracks what Tern
  stores. It's served at https://purlieus.dev/tern/privacy/, the URL Google Play and Health
  Connect ask for.
- **Native folders:** `android/` and `ios/` are generated by `expo prebuild` and
  are gitignored.

## Not built yet

- Distance and weight-from-scale from Health Connect.
