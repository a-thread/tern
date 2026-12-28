# Design

## The palette rule

`coral (#C23A19)` is the **primary action color only** — the way the bill is one small
bright mark on a mostly-white bird. Every other domain has its own hue:

| Domain                | Color                                 |
| --------------------- | ------------------------------------- |
| Steps, movement       | glacier `#4A90A0`                     |
| Weight, trends        | deep water `#3E5A6C`                  |
| Journey, milestones   | aurora `#3A7365` + twilight `#6B5B9A` |
| Streaks, goal moments | midnight sun `#E0A32E`                |
| Whole foods           | kelp `#5C6B4E`                        |
| Rest days             | driftwood `#5B4636`                   |
| Unwell days           | twilight `#6B5B9A`                    |
| Sleep                 | night `#45457A`                       |

If you find yourself reaching for coral to make something stand out, reach for the
domain color instead. The tokens live in
[`src/shared/theme/palette.ts`](../src/shared/theme/palette.ts).

## Light and dark

Tern follows the phone's light or dark setting; there is no switch in the app. Dark mode is
"dusk blue", the deep end of the evening sky card carried into the rest of the app.

- Every area keeps its own hue, in a lighter shade so it reads on dark.
- Coral comes in two shades: `coralFill` behind white text (buttons, switches) stays close to
  the brand coral, and `coral`, for text and icons, is lighter in dark mode.
- Today's skies are dimmed, so the hero isn't the brightest thing on the screen.
- Journey, the popup cards and postcards look the same in both modes.

## Design commitments

These are deliberate and worth preserving as the app grows:

1. **Rewards are for behavior and the goals you set, never body outcomes.** Waypoints come
   from logging, moving, resting and reaching your own goals (steps or movement, water,
   medication). Nothing pays out for a number on the scale or staying under a calorie
   target.
2. **No compensatory mechanics.** Exercise never "earns back" food. There is no
   equivalent of banking steps for a treat. Movement is logged in minutes, never as
   calories burned.
3. **The calorie target can learn, from your own data.** With the adaptive target on (part of Tern Plus),
   Tern estimates how much energy you actually use from what you log and how your trend weight
   moves, so all activity counts without per-workout estimates. It only ever suggests a
   new target, at most once a week and by at most 100 calories; nothing changes until
   you choose it. See [adaptive-target.md](adaptive-target.md).
4. **Rest days are first-class.** They hold the streak (don't increment it), earn
   waypoints, and render in driftwood — visually distinct from a day under the goal. A streak
   freeze does the same job for a day a rest day couldn't cover, and renders in blue.
   A rest day is a real day off, not just a day without a step goal: Today shows a calm
   scene (a tern landing on driftwood at dusk) instead of the sky card and the to-do list,
   and every reminder goes quiet until tomorrow except medication, which stays on. Reminders
   are also quiet for anything already done that day: every meal logged, a weigh-in (or a
   skipped one), the water goal, the check-in, or a dose taken. After
   a night under 5 hours, the link to take a rest day says so. Logging
   remains one tap away and nothing is hidden or locked. A rest day with little logged is
   left out of the adaptive target like any lightly logged day.
   Unwell days sit beside them, with one rule: **Tern asks, never assumes.** The only way
   to one is a line the person taps ("Rest or unwell today?"); nothing is inferred from steps, sleep
   or logging, and nothing is diagnosed, advised or named ("you seem…", symptoms, "get well").
   An unwell day holds the streak without using a rest day or a freeze, keeps only medication
   reminders, shrinks Today to medication, water and the check-in (logging stays one tap
   away), and is left out of the adaptive target. The step goal then climbs back from half over
   a few days, shown as a plain fact on the steps card. Rewards are for logging, never for
   outcomes, and unwell days never reach friends, the ternary or error reports.
5. **Weight is shown as a trend with a visible fluctuation band.** Day-to-day deltas are
   deliberately de-emphasized because they're mostly water.
6. **Food color is information, not judgment.** It maps to NOVA processing level, shows
   the number alongside the color by default (accessibility), is user-overridable, and can
   be switched off entirely in settings.

## Earning rules

A day is a goal day or a rest day, never both: reaching the goal (by steps or by movement)
after taking a rest day returns that rest day to the week's allowance. A day counts as a
goal day once, however it got there. Skipping a meal with "nothing today"
covers it for "all meals" exactly as logging it does (only the meal's own 5 needs food in it),
so a complete log never means eating more than you wanted.
Nothing about these rules rewards under-reporting, and there is no leaderboard — the only
person a padded ledger fools is the person keeping it.

### What earns waypoints

Every rule is for something you did or a goal you set, never for your weight or calorie
totals. The amounts live in
[`WaypointRules`](../src/domain/waypoints/models/waypoint.ts), and the database check in the newest
`waypoint_events_points_check` migration has to agree with them (a test compares the two).

| Source           | Waypoints | For                                                                                                                                                                                                                               |
| ---------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Goal day         | 40        | reaching the step goal, or the movement goal (30 minutes with an account, 60 on the phone without one, unless changed) of activity steps can't see: swims, rides, lifting, yoga, classes. Walks and runs are already in the steps |
| Movement         | 10        | logging any movement that day                                                                                                                                                                                                     |
| All meals        | 15        | every core meal logged or marked "nothing today"                                                                                                                                                                                  |
| Each meal        | 5 each    | food logged in breakfast, lunch and dinner. A skipped meal doesn't pay this one                                                                                                                                                   |
| Rest day         | 10        | taking one (a goal day is never also a rest day)                                                                                                                                                                                  |
| Water, mood      | 10 each   | reaching the water goal, checking in                                                                                                                                                                                              |
| Medication       | 10        | every dose due that day taken                                                                                                                                                                                                     |
| Weigh-in         | 5         | logging one, whatever it says                                                                                                                                                                                                     |
| Streak milestone | 25 – 500  | once, on the day a streak reaches 7, 14, 30, 60, 100, 200 and 365 days                                                                                                                                                            |

Logging for yesterday earns yesterday's waypoints. The goal day, rest days and streak
milestones are today only.

Food can be planned up to two weeks ahead. Planned food counts toward nothing (totals,
averages, streaks or meal waypoints) until it's marked eaten on the day, or the day after,
so a plan never stands in for a log. When the meal Today asks for has a plan, its row can
mark it eaten there, and still opens logging for something else. A meal or a day copied to another day goes in as a plan
too, even when copied to today.

### How far a waypoint goes

The journey is the migration tracked Greenland terns actually fly, in
[`MigrationRoute`](../src/domain/waypoints/models/migrationRoute.ts): 26 stops, 71,200 km. One
waypoint is 2.5 km, so a migration is 28,480 waypoints. A typical engaged day (around 75 waypoints,
plus streak bonuses) gets round in about a year, the same as the bird. A perfect day every day takes
about seven months. No stop is more than about four weeks from the one before at a typical pace; the
longest legs are the slow drift west along the Antarctic ice and the open ocean round the Sargasso Sea.

Each phase (south, the southern summer by the ice, north) is as long as the tracked birds flew it on
average. Within a phase, the distance is shared out between stops by the great-circle length of each leg.
A test checks both. Sources for the route and the stop facts are in
[journey-route-sources.md](journey-route-sources.md).

### Streak freezes

A streak freeze covers one day that would otherwise break a streak. Rest days still come
first: a day under the goal that a rest day holds never uses one. A freeze is earned each
time a streak reaches a multiple of 7 days, up to two held, and is used automatically for
the next day that would break it. A frozen day holds the streak without adding to it, and
shows in blue, with a snowflake on its ring in the week strip. Opening one on Today floats in
an ice float for the tern to land on, in place of the sky card, and it flies off on leaving.

Freezes aren't stored. They're worked out by replaying the day record
([`withFreezes`](../src/domain/activity/models/dayRecord.ts)), so the same history always gives the same
answer and changing a goal or a rest day stays consistent. Earning one costs nothing, and
nothing buys one, so there's no way to spend points to protect a streak.
