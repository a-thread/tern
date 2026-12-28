# Steps and Health Connect (Android)

This page is about Android. iPhone reads Apple Health instead — see [healthkit.md](healthkit.md).
Both sit behind the same switch and the same screen in the app.

Steps are read on the device and never uploaded. In local (no-keys) mode and the guest
preview the app shows sample steps. With an account and no step source, steps stay at
zero and no step waypoints are awarded — sample data would earn a real account waypoints
it didn't earn.

The adapter is [`src/domain/activity/steps.healthconnect.ts`](../src/domain/activity/steps.healthconnect.ts).
It stays off unless `EXPO_PUBLIC_HEALTH=1` (the old name `EXPO_PUBLIC_HEALTH_CONNECT` still works), and has been verified by manual
testing on an Android device.

## Turning it on

Health Connect is a native module, so Expo Go can't load it. You need a dev client.

1. `.env` has `EXPO_PUBLIC_HEALTH=1` (the adapter stays off without it).
2. `npx expo prebuild` then `npx expo run:android`, with a device or emulator that has
   Health Connect — built in on Android 14+, a Play Store app before that. Or build one:
   `eas build --profile development --platform android`.
3. In the app: Settings → Health data → _Connect_.

Before Android 14, Health Connect is an app from the Play Store. When it's missing or too old, the
Health data screen, the setup wizard and Getting started offer _Install_ or _Update_, which opens its
Play Store page (`src/domain/health/healthApp.health.ts`). From Android 14 it's built in, so a missing
one counts as not available.

## What's already configured

The package, its config plugin, the `READ_STEPS`, `READ_EXERCISE`, `READ_SLEEP` and `READ_HEALTH_DATA_HISTORY` permissions and the Android build
settings (minSdk 26) are set up in `package.json` and `app.json`. The config plugin adds
both the rationale intent and the Android 14 permission-usage alias, which Health Connect
requires. `plugins/withHealthPrivacyPolicy.js` points both at a small screen that opens the privacy
policy.

`react-native-health-connect` 4.x needs compileSdk 35+, which the app's compileSdk 37 (set in `app.json` through `expo-build-properties`) provides. The
app targets API 36, as Google Play requires.

## History

Health Connect only returns data from the 30 days before an app was first allowed, unless the app also
holds `READ_HEALTH_DATA_HISTORY`. Tern asks for it in the same request as the types
(`askToReadAll` in `src/domain/health/healthConnect.ts`), so Trends can reach back 180 days. Someone who
allowed a type before this was added gets the ask by switching that type off and on, or from Health
Connect's own settings. The library can't report whether it was granted, so Tern doesn't check.

## Workouts

With movement tracked, Tern can also read exercise sessions (Settings → Health data →
Workouts, which asks for the `ExerciseSession` read permission). Each session becomes
read-only movement on the day it started: its length in minutes and an activity mapped from
the exercise type (`src/domain/movement/movement.healthconnect.ts`). Sessions are read live
and never stored, so nothing is duplicated. Logging movement by hand always works too.

## Sleep

Settings → Health data → Sleep asks for the `SleepSession` read permission (`READ_SLEEP`). Each
session's stages become samples (`sessionToSamples` in `src/domain/sleep/models/sleepSession.ts`),
and the night for each day is chosen as on iPhone (see [healthkit.md](healthkit.md)): the longest
sleep that ended that day, from one source.
Nights are read live and never stored; a night someone logs or rates by hand is stored like the rest of
the log. The first time nights are found, sleep tracking switches itself on, once.

## How the screen works

Each type (Steps, Workouts, Sleep) is a switch on Settings → Health data. Switching one on asks for that
type's permission, and the row says what was read over the past week, or "Tern can't read these yet"
with _Allow access_. Before anything is read, one _Connect_ button on the summary card asks for every
switched-on type in one request, as setup does; after that, a type still waiting is asked for from its own row only.
Health Connect stops showing its permission sheet once a permission has been declined twice, so
after a request comes back refused the row offers _Open Health Connect_ instead
(`openHealthConnectSettings`), where Steps or Exercise can be turned on for Tern. _Sync now_ re-reads every type. Between returns to the app, the 5-minute re-read
skips past days (`src/domain/health/utils/pastDayCache.ts`) and reads only today and yesterday,
since a watch or ring often syncs the next morning. Coming back to the app, _Sync now_ and pull to
refresh drop that cache and read everything again, so access allowed meanwhile shows up.

## Rules of thumb

- **Declare only the permissions you actually read.** Google Play reviews every declared
  health permission, and each one is something you have to justify. A new one needs a
  [manual upload](RELEASING.md#adding-a-health-permission).
- **Always keep the manual step-entry path working.** Permissions fail often enough that
  they can't be the only route into the app.

## Troubleshooting

"Not available in this build" means the flag is off or the module didn't load. If step
counts look wrong, check the `aggregateGroupByPeriod` call against the library docs.

## iOS

Apple Health is a separate adapter; see [healthkit.md](healthkit.md).
