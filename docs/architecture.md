# Architecture

Code is organised by screen, not by kind. A file lives next to the screen (or the single
component) that uses it, and only moves up when something else needs it. The rules (layers,
where a file goes, enums, constants) are in [CLAUDE.md](../CLAUDE.md); this page explains the
shape and why.

## Layout

```text
src/
  AppProviders.tsx, AuthGate.tsx, BackendContext.tsx, providerOrder.ts  the composition root
  navigation/              RootNavigator, the route registry (types.ts), typed navigation hooks
  today/                   Today, TodayScreen, rest-day/, components/, hooks/, models/
  food/                    Food, log-food/ (the Add food stack), edit-food/, save-meal/
  trends/                  Trends, steps-detail/, weight-detail/, and the trend cards
  journey/                 Journey, the map, waypoints/, milestone/
  settings/                Settings: settingsStack, the index, and one folder per page (water/, mood/, targets/…)
  auth/                    sign in, create account, forgot and reset password
  movement/, check-in/, log-weight/  modal flows
  domain/<name>/           what several tabs share: a Context, its repository, models
  shared/                  used by more than one tab, generic or not: components/, hooks/, models/, state/, theme/, utils/
```

Inside a screen the same shape repeats, and a component's private pieces nest in its own
folder: `search/components/FoodGroup/components/FoodResultRow/` is only used by `FoodGroup`.

## Domains

Each folder in `domain/` holds one kind of data: `<Name>Context.tsx`, `<name>.repository.ts`
(the interface plus an in-memory version), `<name>.repository.local.ts` (the phone) and its
`models/`. Third-party food APIs (USDA, Open Food Facts) are in `domain/food/sources/`.

`settings` sits below the other domains. It owns the types of its own fields (`Aim`,
`StepGoal`, `WaterGoal`…) and imports no feature domain, while the others read
`SettingsContext`.

Only `BackendContext` builds repositories, and `AppProviders` hands each to its provider, so
nothing else knows which version it got. `AppProviders` also checks the provider order at
start-up (`assertProviderOrder`), so a provider placed too high fails loudly.

## Storage

Everyone reads and writes the phone's SQLite database, a Tern Plus account included. Tests
and development without keys use the in-memory versions. Tests run the same cases against
both, with sql.js standing in for SQLite.
[`localSchema.ts`](../src/shared/backend/localSchema.ts) is append-only, like the Supabase
migrations. Every data table is listed once in
[`dataTables.ts`](../src/shared/backend/dataTables.ts), and export, restore, delete and sync
all read that list.

Settings › Your data exports a `.json` file, which "Restore from a file" merges back in. Rows
already on the phone win; settings are the file's, except on a synced account, which keeps its
own. The phone's files are also covered by Android Auto Backup and iCloud.

Tern doesn't encrypt the database itself: the OS encrypts app files at rest. The sign-in
session is the exception. [`secureSessionStorage.ts`](../src/shared/backend/secureSessionStorage.ts)
keeps it AES-encrypted, with its key in the Keychain / Keystore.

### Sync

An account's log is kept on each of its phones and synced with Supabase by
[`syncEngine.ts`](../src/shared/backend/sync/syncEngine.ts):

- SQLite triggers note every change in `sync_outbox`, so repositories don't know about sync.
- **Push** sends waiting changes through `sync_push` in batches of 200.
- **Pull** is one `sync_pull` request. It answers "unchanged" from the account's change
  counter, or returns the rows and deletions since the last pull.
- The newest write to a row wins, and edits not yet sent survive a pull.
- It runs on launch, on returning to the app and two seconds after a write. While the app
  is open it checks every minute, backing off to ten minutes while nothing changes.
  `SyncRefresh` then reloads only the Contexts that changed.

Ternaries, health data consent, the Plus check and the shared common foods stay on Supabase.

## Tern Plus

Tracking is free. Tern Plus adds online food search (`useFoodLookup`), the adaptive calorie
target (`useAdaptiveTarget`), ternaries and sync; barcode scanning stays free. Buying needs no
account, which only sync and ternaries do. A free trial is shown only as the store reports it,
and [`TrialReminderSync`](../src/auth-gate/components/TrialReminderSync/TrialReminderSync.tsx) warns before it ends. The store is
the source of truth: [`SubscriptionContext`](../src/domain/subscription/SubscriptionContext.tsx)
reads the `plus` entitlement from RevenueCat. The server is asked too, so Plus granted by hand
in `tern.entitlements` counts. Without a RevenueCat key, buying is free in development (see
[RELEASING.md](RELEASING.md) for testers).

There are two tiers:

1. **Supporter** (`supporter_annual`): yearly Plus, plus a trail colour on Journey as a
   thank-you. It unlocks a `supporter` entitlement alongside `plus`, and the server checks
   only `plus`.
2. **Plus**: monthly or yearly. Setting `"founding": true` in the
   offering's metadata badges yearly Plus as the founding price, with no release.

**Tips** sit outside the tiers: one-off products in the `tips` offering, which unlock nothing.

`AuthGate` decides where the log lives, using the moves in [`accountMoves.ts`](../src/accountMoves.ts):

- **Plus:** the phone, synced with the account. Joining queues the phone's own log to send,
  but its settings wait until the account's have been read: an account that has settings keeps them,
  plus any medications added on the phone (`joinSettings`). Another account's copy is cleared
  first, so logs never mix.
- **Plus ended:** the phone stops syncing and keeps what it has.
- **Plus not confirmed:** the phone's own log stays as it is.
- **Log out:** a fully synced copy leaves the phone. One with unsent changes stays until that
  account signs back in.

Syncing waits on consent to keep health data on the server (GDPR Art. 9). `ConsentGate` shows
`HealthConsentScreen` until the account has a row in `tern.health_consents` for
`HealthConsent.POLICY_VERSION`. Withdrawing stops syncing and erases the server's copy.

The server enforces Plus too. Writes to every log table need `tern.has_plus()`, but reads and
deletes don't, so a lapsed account can still be exported and erased. `tern.entitlements` is
written only by the `plus` Edge Function ([`supabase/functions/plus/`](../supabase/functions/plus/)),
which RevenueCat's webhook and the app both call.

## Ternaries

A ternary is a small invite-only circle of Plus friends flying one shared bird (design in
[ternaries.md](ternaries.md)). It needs an account, so the phone-only backend has no ternary
repository. Its provider is app-wide because Journey and `journey/ternary/` both read it.

A ternary flies Greenland's route or the Dutch one (`RouteId`), chosen when it starts.
Route-aware code defaults to Greenland's, so your own journey never passes one.

Ternary tables have row-level security with no policies, so the app reaches them only through
the security-definer functions in
[`20261111000000_ternaries.sql`](../supabase/migrations/20261111000000_ternaries.sql).
`ternary_state` decides what a friend sees, and `settle_ternary_days` (pg_cron, daily) writes
each finished day once.

## Waypoints

Awards for today and yesterday follow the log as it stands, so removing a meal takes its award
back. Earlier days are settled. The server checks the points for each source.

## Supabase

Setting a project up is in [supabase/README.md](../supabase/README.md), and
`supabase/migrations/` is the schema of record.
