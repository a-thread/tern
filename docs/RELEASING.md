# Releasing Tern

Builds run on GitHub Actions runners with `eas build --local`, so they don't use the EAS build
quota; EAS still holds the signing credentials and the build numbers. App id:
`com.purlieus.tern`, Expo owner `purlieus-systems`.

What it relies on, if a key ever needs replacing:

- GitHub secrets: `EXPO_TOKEN` (an Expo robot user's token) and `PLAY_SERVICE_ACCOUNT_JSON`
  (the JSON key of `github-service@tern-509703.iam.gserviceaccount.com`, which uploads
  straight to Play and so skips the EAS Submit queue). For iOS, `ASC_API_KEY_ID`,
  `ASC_API_ISSUER_ID` and `ASC_API_KEY_P8` (the whole .p8 file): an App Store Connect API key
  with the App Manager role, from Users and Access > Integrations > App Store Connect API. The
  ios job uploads to TestFlight with it directly, since the EAS Submit queue can take over an
  hour. Optionally `RELEASE_TOKEN`: a
  fine-grained personal access token for this repo only, with Contents and Workflows read and
  write. The release job tags with it, because the default `GITHUB_TOKEN` is refused (HTTP 403)
  when the release commit changes a file in `.github/workflows/`. Without it those releases
  upload but don't tag; tag them by hand. It expires, so renew it when GitHub emails.
  `SOURCE_MAP_KEY` encrypts the source maps ([below](#looking-up-a-stack-position)).
- EAS: the Android keystore (back it up with `npx eas-cli credentials`) and the environment
  variables `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`,
  `EXPO_PUBLIC_USDA_API_KEY`.
- The Play track is `internal` in `eas.json`; change it there to send builds elsewhere.

## Every release

Releases are automatic ([release.yml](../.github/workflows/release.yml)). Merge a PR whose title
is a conventional commit (the `PR title` check enforces it):

| Title                                                       | Release                       |
| ----------------------------------------------------------- | ----------------------------- |
| `fix: …`, `fix(deps): …`, `perf: …`                         | patch, 0.1.2 → 0.1.3          |
| `feat: …`                                                   | minor, 0.1.2 → 0.2.0          |
| `feat!: …` or a `BREAKING CHANGE:` footer                   | major (minor while below 1.0) |
| `chore`, `ci`, `docs`, `refactor`, `test`, `style`, `build` | none                          |

Only commits that change what ships, or how it's built, count (the paths are listed in
[next-version.sh](../.github/scripts/next-version.sh)). A `fix:` that only touches CI, docs,
`supabase/` or `scripts/` doesn't release on its own; its bump joins the next app change. To
release without one (say, after fixing a secret), run Actions > Release > Run workflow: it ships
everything since the last tag as at least a patch.

On each push to `main` the workflow runs typecheck, lint and tests, works out the version from
the commits since the last `v*` tag, builds, uploads to the Play internal track (and TestFlight
once iOS is on), and only then creates the `vX.Y.Z` tag and GitHub release with notes from the
PR titles. A failed release leaves no tag, so the next merge retries with everything since the
last one. Merges that land during a release are picked up by the next run.

Android builds for phones only (`armeabi-v7a`, `arm64-v8a`, set in the build-android action), so
the Play build doesn't install on x86 emulators or x86 Chromebooks.

The Android build keeps a ccache of compiled C and C++ ([ccache action](../.github/actions/ccache/action.yml)),
saved from `main` once per `package-lock.json`. Its log ends with `ccache --show-stats`; a low hit
rate after a release that didn't touch native dependencies means the cache isn't matching. iOS
uses Xcode's compilation cache, which covers Swift
([withXcodeCompilationCache](../plugins/withXcodeCompilationCache.js)), saved from `main` once
per `package-lock.json` and `app.json`. Cold, iOS takes 15–20 minutes; if a warm build still
does, the cache isn't matching (the build step prints its size).

Builds start alongside typecheck, lint and tests; nothing uploads until those pass.

Every job that installs dependencies reuses `node_modules` saved from `main` when
`package-lock.json` (and `.node-version`) haven't changed, and only runs `npm ci` otherwise.
Build jobs also restore npm's download cache for the install `eas build --local` runs.

### Updates instead of store builds

An app build has two layers: the native code (the app shell, Expo modules, HealthKit,
RevenueCat), which only a store build can change, and the JavaScript in `src/`, which most
releases are all about. With `expo-updates`, the app can download new JavaScript from Expo
instead, so a JavaScript-only release takes a few minutes rather than a store build. This is off
until the repository variable `OTA_RELEASES` is `true`.

**How a release decides.** Each build has a runtime version: a fingerprint of everything native
(native packages, config plugins, `app.json`), leaving out the version number. Keep Expo's
default fingerprint settings: prebuild rewrites the `android` and `ios` scripts in
`package.json`, which the defaults leave out, and a mismatch fails the build. An update only
reaches installs with the same runtime, so new JavaScript never lands on a native shell that
can't run it. Each release
attaches `runtimes.json` to its GitHub release with the runtime of each platform's store build.
The next release works out its own and, per platform: same runtime → an EAS update on the
`production` channel; different → a store build as usual.

**Before turning it on:**

- An update skips the "try it on a phone, then promote" step below. It goes straight to every
  install with that runtime, **including builds already promoted to production in Play**.
- The app downloads an update on one launch and runs it from the next.
- Runtimes are recorded even while `OTA_RELEASES` is off, so the very next JavaScript-only
  release after turning it on is an update, with no store build first.
- The Expo robot behind `EXPO_TOKEN` needs permission to publish updates.

**Store builds anyway:** run the workflow with `store-build` ticked.

**If the iOS build warns that its runtime differs from Linux's:** the iOS build runs on macOS but
the comparison runs on Linux, and they worked out different runtimes. iOS then always gets a
store build, never an update. It's slower but nothing breaks; find which fingerprint source
differs (`npx expo-updates runtimeversion:resolve --platform ios --debug` on each).

The version comes from the tag, through `APP_VERSION` in [app.config.ts](../app.config.ts);
`app.json`'s `version` is only the local fallback. Build numbers come from EAS.

What stays with you: promoting a build from internal testing to production in the Play Console,
after trying it on a phone.

## Adding a health permission

Play's Health apps form (App content > Health apps) only offers a box for a permission it has seen in
an uploaded bundle, and it rejects a release whose bundle asks for a permission the form doesn't
describe. The release job's upload is all or nothing, so the first release with a new
`android.permission.health.*` fails in `submit-android` with "You must let us know whether your app
includes any health features", and Play keeps nothing. Get that bundle in by hand once:

1. From the failed run, download the `android-production` artifact (kept 5 days):
   `gh run download <run id> -n android-production`.
2. Play Console > Testing > Internal testing > Create new release: upload `tern-android.aab` and
   **Save** it as a draft.
3. App content > Health apps now lists the permission. Describe its use, like the others, and send
   the change for review.
4. Once it's approved, discard the draft and run Release by hand with **store-build** ticked
   (`gh workflow run release.yml -f store-build=true`). That builds a new build number and tags the
   version the failed run didn't.

The iPhone side needs no upload: the HealthKit usage text is in `app.json`.

## Store listings

A merge that changes [store-listing.md](store-listing.md) sends it to both stores
([store-listing.yml](../.github/workflows/store-listing.yml)); Actions > Store listing reruns it. A
test fails CI if a field is missing or over its limit.

- **Play:** the service account needs the store presence permission (Manage account > Users and
  permissions).
- **App Store:** name and subtitle change only while the app info isn't in review; the description
  and keywords go on the version being prepared, so create it first.

Screenshots, App Privacy and Data safety stay manual.

## Looking up a stack position

Each release keeps its source maps on the GitHub release, encrypted with `SOURCE_MAP_KEY` (keep
every key you've used in your password manager). In Git Bash, with the report's version and platform:

```bash
gh release download v0.23.0 --pattern 'source-map-android-*'
read -rsp 'SOURCE_MAP_KEY: ' SOURCE_MAP_KEY && export SOURCE_MAP_KEY
openssl enc -d -aes-256-cbc -pbkdf2 -md sha256 -pass env:SOURCE_MAP_KEY \
  -in source-map-android-0.23.0-*.gz.enc | gunzip > android.map
npx metro-symbolicate android.map 1 12345   # the numbers after the bundle's name
```

If the line isn't in the reported function, the report came from a failed release that reused the
version: get that run's map with `gh run download` (kept 90 days).

## Testers and Tern Plus

- **Play internal testing** (the production build, installed from Play): add the tester's
  Google account under Play Console > Settings > License testing. Their purchases are test
  purchases that charge nothing (subscriptions renew every few minutes and end after a few
  renewals), and RevenueCat grants `plus` from them as usual, marked as sandbox.
- **TestFlight:** purchases there are sandbox purchases and charge nothing.
- **One account, by hand:** in RevenueCat, open the customer (their Tern user id once signed
  in) and grant the `plus` entitlement as a promotional one, for a set time or for good. The
  app asks the server to look the account up each time it opens, so the grant reaches
  Supabase too.

The server checks Plus as well (see [supabase/README.md](../supabase/README.md#tern-plus)): an
account can only be written to with a `tern.entitlements` row. Store and promotional
purchases get one automatically. To give someone Plus without a purchase, once they've made an
account, grant it in RevenueCat as above, or add the row by hand:

```sql
insert into tern.entitlements (user_id, source) values ('<their user id>', 'manual');
```

## Moving testers to the release

What carries over from external testing (Play closed testing, TestFlight external testing):

| | Play closed testing | TestFlight external |
| --- | --- | --- |
| The app and the log on the phone | Kept. It's the same Play-signed app, so the production release is an update | Kept, once they install the App Store version over the TestFlight build. It doesn't switch by itself |
| Their account | Kept | Kept |
| Tern Plus they bought | Real if they weren't on License testing (that's a real subscription that carries on), a test purchase that lapses if they were | Sandbox only. It lapses, and nothing carries over |
| Builds | They stay on the test track until they leave the programme from its opt-in link | TestFlight builds expire after 90 days |

When a test or sandbox purchase lapses, nothing is lost. The signed-in account's log is
copied to the phone and syncing stops until they subscribe for real.

At launch:

1. Tell testers how to keep the founding price before it changes: subscribe while it's on
   sale, or get Plus by hand (a RevenueCat promotional grant or a `manual` entitlement).
2. Take testers off Play Console > Settings > License testing. Otherwise their purchases in
   the real app stay test purchases.
3. Ask TestFlight testers to install Tern from the App Store.
4. Check that the production build uses the same Supabase project the testers' accounts are
   in.
5. Check the Play Console's Dashboard for what a personal account needs from closed testing
   before it can apply for production.

## iPhone

Not shipped yet. Everything in the repo is ready for a first build; what's left needs an Apple
Developer Program membership ($99/year), because nothing but Expo Go can run on a real iPhone
without one, and Expo Go can't load Apple Health.

One-time setup:

1. Join the Apple Developer Program, then create the app in App Store Connect with bundle id
   `com.purlieus.tern`. Note its numeric Apple ID and put it in `eas.json` as
   `submit.production.ios.ascAppId`.
2. `npx eas-cli credentials -p ios`: EAS creates the distribution certificate and provisioning profile,
   and enables the HealthKit capability on the App ID from the entitlement in `app.json`.
3. Register your iPhone for development builds: `npx eas-cli device:create`.

First build and check (see [healthkit.md](healthkit.md) for what to look at):

1. `eas build --profile development --platform ios`, install on the iPhone, run the app with `npx expo start --dev-client`.
2. Settings > Health data > Connect Apple Health. Steps for the last week should match the Health app,
   including a day with both iPhone and Watch data. Workouts should show as read-only movement.
3. Check reminders, the barcode scanner, sign-in and the password-reset link.

TestFlight:

1. Add the `ASC_API_*` secrets (see the top of this page), then set the repository variable
   `IOS_RELEASES` to `true`. From then on every release also builds iOS and uploads it to
   TestFlight (it fails early if any of the secrets is missing).
2. In App Store Connect > TestFlight, add testers to an internal group. Builds expire after 90 days.

App Store: screenshots, the privacy policy URL (https://purlieus.dev/tern/privacy/), the support URL (https://purlieus.dev/tern/support/), App Privacy answers, and review
notes explaining the HealthKit use (guideline 5.1.3).
