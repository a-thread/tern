# Tern — React Native Standards

Expo / React Native / TypeScript. All app code lives under `src/`.

**Imports**: use a relative path when the target is at most two levels up (`./x`, `../x`,
`../../x`). Reaching into `shared/` from outside it always uses the `@shared/` alias
(`@shared/theme` is `src/shared/theme`). Anything else further away uses `@/`, which is `src/`
(`@/domain/food/FoodContext`), rather than a `../../../` chain.

## Folder Structure

```
src/
  AppProviders.tsx  AuthGate.tsx  BackendContext.tsx  providerOrder.ts   composition root
  RemindersSync.tsx  SyncRefresh.tsx  use<Name>.ts  …                    what the root alone runs, app-wide
  navigation/                   RootNavigator, the route registry (types.ts), useAppNavigation
  <tab or flow>/                today, food, trends, journey, settings, auth, movement, check-in, day-note, log-weight
    <Name>Screen.tsx            one screen, or <Name>Stack.tsx for a navigator
    <screen>/                   a sub-screen: its own folder, same shape as this one
      <Name>Screen.tsx
      components/<Name>/<Name>.tsx          one folder per component, with its test beside it
      hooks/  models/  utils/               only what this screen's components share
    components/ hooks/ models/ utils/       used by 2+ screens of this tab
  domain/<name>/                data and rules used across tabs: <Name>Context.tsx, <name>.repository.ts,
                                .repository.supabase.ts, .mock.ts, models/, hooks/, sources/
  shared/                       anything used by more than one tab or feature (UI, hooks, utils), generic or not: components/ (ui/, charts…),
                                hooks/, models/, state/, theme/, backend/, utils/
```

### Where a file goes

1. **Used by one screen** → inside that screen's folder.
2. **Used by one component** → inside that component's folder, in its own `components/`, `hooks/`,
   `models/` or `utils/`. A subcomponent used only by `FoodGroup` lives in `FoodGroup/components/`.
3. **Used by several components of the same screen or tab** → the closest common parent's
   `components/`, `hooks/`, `models/` or `utils/`.
4. **Used across tabs** → `domain/<name>/` if it is about the app's data or rules (a Context, a
   repository, a model, a hook that reads them), `shared/` if it is UI or plumbing several tabs use (it may read `domain/`, e.g. `IntakeBars`).
5. `shared/` means used by **more than one component or util**. One consumer means it moves next to
   that consumer. When a second tab starts using something, promote it then, not before.
6. Models, hooks and utils ship alongside the components that use them, the same way.
7. Only create a folder when it has a file in it. A component gets a folder (`Name/Name.tsx`) so
   its private pieces and its test have somewhere to live.

## Layers

| Layer | Lives in                         | Rule                                                                                    |
| ----- | -------------------------------- | --------------------------------------------------------------------------------------- |
| Data  | `domain/<name>/*.repository*.ts` | I/O only. No React, no state. Behind an interface; the in-memory one is what tests use. |
| Rules | `models/`, `utils/`              | Pure functions, types and constants. Never import React, a Context or a repository.     |
| State | `domain/<name>/*Context.tsx`     | Composes a repository. Owns the actions. Exposes what the UI reads.                     |
| UI    | screens, `components/`, `hooks/` | Reads the Context and wires the view. No business rules.                                |

- Only `BackendContext` (and tests) may import a repository. Screens ask their Context. The exception
  is a flag or cache kept only on the phone, never synced: it is a small `*.repository.ts` in its
  domain, which the code that uses it imports.
- `utils/` may hold a small platform helper (a dialog, a file picker, a layout measurement).
- Components inside a screen read their Context directly; **props are for `shared/` components**.
- State that belongs to one flow is provided at that flow's navigator; only app-wide state is
  mounted in `AppProviders`.
- Dependencies point down: `domain` → `shared` → screens → `app`. `shared/` may read `domain/`; `domain/` never imports `shared/components`. A screen never imports another tab's
  folder; if two tabs need something, it goes to `domain/` or `shared/`.

## Conventions

- **Constants live in classes**: `static readonly` members (`WaterLimits.MAX_DRINK_OZ`), not loose
  `UPPER_CASE` exports. A lone constant may stay a `const`.
- **Enums, not string unions**, for a closed set that is compared or switched on (`DayState`,
  `Meal`, `Frequency`, `TrendRange`). Compare with the member, never a literal.
- **No generic names** (`types.ts`, `helpers.ts`, `components.tsx`) and **no barrel `index.ts`** files.
  Import the real file. The exceptions are `@shared/theme` (the design tokens) and
  `@shared/components/ui`, the shared primitives (`Group`, `Row`, `Icon`, `Stepper`…).
- **Keep import lists short**: one import line per module (lint enforces it), and when a screen pulls
  in many Contexts just to wire one behaviour (pull to refresh across six of them), put that in a hook
  beside the screen (`useTodayRefresh`) so the screen imports one thing.
- **Split by reason to change**: when a file (a component, Context, repository or model) would be edited
  for two unrelated reasons, make it two.
- **Code documents itself**: reach for a clearer name or a smaller function before a comment. A
  declaration doesn't need one just for being exported.
- **Comments say why, briefly**: one or two lines for what the code can't say: a non-obvious rule, a
  magic number, a unit or format, what null means, or a workaround. Don't restate the name or the
  code, label JSX blocks (SVG art is the exception), walk through a function, or repeat product
  reasoning that belongs in `docs/design.md`.

## Anti-patterns

- A file in `shared/` that only one component uses.
- A screen importing from another tab's folder.
- Prop-drilling inside a screen instead of reading the Context.
- A repository imported outside `BackendContext` and tests.
- A string-literal union for a value compared more than once.
- A `../../../` chain (three or more levels up) instead of `@/`, or a relative path into `shared/` instead of `@shared/`.

## Changes and pull requests

- A bug fix starts with a test that fails because of the bug, above all in sync and consent.
- A PR does one thing, small enough to review in a sitting: about 400 lines, not counting tests,
  translations or generated files. Say so early when a task won't fit, and offer smaller steps.
- A refactor gets a PR of its own and changes nothing a person can see.
- A database migration gets a PR of its own, merged before the code that needs it
  (`.claude/rules/supabase.md`).
- PR titles are Conventional Commits; CI checks them and the release notes are written from them.
- Keep PR descriptions and release notes short, using the PR template. Under testing, list only manual
  checks, not CI results. Update the description when the branch changes.
- Branches are `feat/…`, `fix/…` or another commit type, then plain words. Never `claude/…` or a hash.
- No Claude co-author or "Generated with" lines in commits or PRs.
- Commands for a person to run, in chat or in docs, are written for PowerShell.

## Verification

Run all three before calling a change done:

- `npm run typecheck`
- `npm run lint`
- `npx jest --ci`

Anything visual also needs a look in the app (`npx expo start`).

## Rules for one part of the code

UI, data, Supabase and translation rules are in `.claude/rules/`, and load when a matching file is read
or edited. Before changing files with a shell command, read the matching rule yourself.

## References

- Architecture and storage: `docs/architecture.md`
- Design tokens and commitments: `docs/design.md`
- React Navigation: https://reactnavigation.org
