# Search scorecard

218 queries in English, Spanish and Portuguese, run through the real ranking code, to judge
ranking and typo-tolerance changes by. No network: database answers are recorded.

```
npx jest --ci searchScorecard
```

It prints the score per language and category, then every known miss with what shows first. The
cases are in [`scorecard/`](../src/food/log-food/search/scorecard).

## Changing search

- A case that passes today must keep passing.
- A known miss carries a `miss` reason. When it starts passing, the test fails until the reason is
  deleted, so the gain is held.
- `at` is the row where a known miss shows what's wanted today; it fails if that sinks further. Lower
  it when search improves.
- A new query goes in the language's case file. Say what a person would want first, not what
  search does now.

## What it judges

- The first screen of rows: the phone's, then USDA and Open Food Facts added below with `stableMerge`.
- Only searches with a recorded answer (`off`, `usda`) have database rows. The rest judge the
  phone's list alone, and a Tern Plus user may see packaged rows above it. Record an answer where
  that matters.
- `brand` asks that the top rows be that brand. `repeats` asks that the top three not repeat a name.
- A half-typed database search is ranked against the answer recorded for the whole words.
- The request must match what was recorded, so a change to what's sent (say, correcting a typo
  first) fails until the new request's answer is recorded.
- It doesn't cover the screen: debouncing, narrowing old answers while typing, or serving sizes.

## Baseline (December 2026)

| Category   | en      | es    | pt    | all     |
| ---------- | ------- | ----- | ----- | ------- |
| everyday   | 29/29   | 12/12 | 11/11 | 52/52   |
| multi-word | 36/36   | 16/16 | 16/16 | 68/68   |
| plurals    | 8/8     | 4/4   | 4/4   | 16/16   |
| accents    | -       | 6/6   | 6/6   | 12/12   |
| brand      | 7/7     | 3/3   | 3/3   | 13/13   |
| repeats    | 0/5     | -     | -     | 5/5     |
| half-typed | 11/11   | 4/4   | 4/4   | 19/19   |
| typos      | 0/16    | 0/7   | 1/6   | 28/29   |
| history    | 3/4     | -     | -     | 3/4     |
| total      | 114/116 | 52/52 | 50/50 | 216/218 |

Late database rows changed the top five in 4 of 26 searches.

## Recorded answers

`openFoodFacts.fixture.json` and `usda.fixture.json` hold real answers, recorded once in December
2026 and trimmed to the fields the app reads. Open Food Facts data is
[ODbL](https://opendatacommons.org/licenses/odbl/); USDA FoodData Central is public domain. To add
one, make a single request shaped like the app's
([`openFoodFacts.ts`](../src/domain/food/sources/openFoodFacts.ts),
[`usdaRequest.ts`](../src/domain/food/sources/usdaRequest.ts)) with a generic User-Agent, and keep
it small. Don't re-record to make a case pass.
