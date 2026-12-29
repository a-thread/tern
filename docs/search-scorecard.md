# Search scorecard

176 queries in English, Spanish and Portuguese, run through the real ranking code, to judge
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
- A new query goes in the language's case file. Say what a person would want first, not what
  search does now.

## What it judges

- The rows a Tern Plus user ends up with: the phone's rows first, then USDA and Open Food Facts
  folded in with `stableMerge`. Only searches with a recorded answer (`off`, `usda`) have database
  rows, so most queries measure the phone's list alone.
- `brand` asks that the top rows be that brand. `repeats` asks that the top three not repeat a name.
- A half-typed database search is ranked against the answer recorded for the whole words.
- It doesn't cover the screen: debouncing, narrowing old answers while typing, or serving sizes.

## Baseline (December 2026)

| Category   | en    | es    | pt    | all     |
| ---------- | ----- | ----- | ----- | ------- |
| everyday   | 18/26 | 8/10  | 7/9   | 33/45   |
| multi-word | 12/16 | 6/8   | 7/9   | 25/33   |
| plurals    | 7/8   | 4/4   | 4/4   | 15/16   |
| accents    | -     | 6/6   | 6/6   | 12/12   |
| brand      | 7/7   | 3/3   | 3/3   | 13/13   |
| repeats    | 0/5   | -     | -     | 0/5     |
| half-typed | 10/11 | 4/4   | 4/4   | 18/19   |
| typos      | 0/16  | 0/7   | 1/6   | 1/29    |
| history    | 3/4   | -     | -     | 3/4     |
| total      | 57/93 | 31/42 | 32/41 | 120/176 |

Late database rows changed the top five in 3 of 24 searches.

## Recorded answers

`openFoodFacts.fixture.json` and `usda.fixture.json` hold real answers, recorded once in December
2026 and trimmed to the fields the app reads. Open Food Facts data is
[ODbL](https://opendatacommons.org/licenses/odbl/); USDA FoodData Central is public domain. To add
one, make a single request shaped like the app's
([`openFoodFacts.ts`](../src/domain/food/sources/openFoodFacts.ts),
[`usdaRequest.ts`](../src/domain/food/sources/usdaRequest.ts)) with a generic User-Agent, and keep
it small. Don't re-record to make a case pass.
