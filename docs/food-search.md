# Food search

Search answers from the phone first and the network second, in one ranked list. The network
sources (3 and 4) come with Tern Plus; barcode scanning doesn't need it. Without Plus, a search
that finds nothing on the phone asks Open Food Facts, only to offer Plus if it has matches.

1. **Your foods**: what you've logged in the last 90 days.
2. **Common foods**: a list of about 3,250 everyday foods with clean names, kept on the
   phone and searched on every keystroke.
3. **Packaged foods**: Open Food Facts, after a pause in typing.
4. **USDA**: live FoodData Central search, only when the phone has fewer than three matches
   (`LookupRules.USDA_BELOW` in [`useFoodLookup.ts`](../src/food/log-food/search/hooks/useFoodLookup.ts)).

## Common foods

Built from USDA FoodData Central (public domain) bulk downloads: Survey (FNDDS), Foundation
and SR Legacy. [`scripts/buildCommonFoods.ts`](../scripts/buildCommonFoods.ts) does the build:

- It turns raw descriptions into a name and a detail ("Chicken, broilers or fryers, breast,
  meat only, cooked, roasted" → "Chicken breast" · "meat only, cooked, roasted"), using
  [`splitUsdaName`](../src/domain/common-foods/models/commonFoodName.ts).
- It keeps household portions first ("medium banana" before "oz").
- It picks one food per name and detail, favoring plain forms ("Egg, whole, raw" over
  "Egg, creamed") and foods as people eat them.
- Raw foods of one name share sizes and counts, but a row only lends to rows of its kind: a
  plain apple's sizes fit a Fuji, a banana pepper's don't fit a jalapeno. The closest kind's sizes win.
- It suggests a NOVA type only for clear cases ([`suggestTier`](../src/domain/common-foods/models/commonFoodTier.ts):
  whole foods, culinary ingredients, bread and cheese; never ultra-processed).
- Hand corrections (names, aliases like "oj", ranks, types) live in
  [`scripts/commonFoods/overrides.json`](../scripts/commonFoods/overrides.json). The build lists
  overrides that matched nothing.
- A food none of the three data sets has goes in
  [`scripts/commonFoods/branded.json`](../scripts/commonFoods/branded.json), with the per-100 g
  figures of one label in USDA's Branded Foods and its `fdcId`. Labels round small servings to
  zero, so spices can't come from there.

To update the list, download the JSON versions of the three from
[FoodData Central](https://fdc.nal.usda.gov/download-datasets), unzip them, then:

```
npx tsx scripts/buildCommonFoods.ts --fndds <surveyDownload.json> --foundation <foundation.json> --sr <srLegacy.json>
npx tsx --env-file=.env scripts/publishCommonFoods.ts
```

The build takes `--out` and `--limit` (3,250). Publishing reads `EXPO_PUBLIC_SUPABASE_URL` (or
`SUPABASE_URL`) and `SUPABASE_SECRET_KEY` from `.env`. The secret key (or the legacy
`SUPABASE_SERVICE_ROLE_KEY`) bypasses row-level security: `.env` is gitignored, and the name must
never start with `EXPO_PUBLIC_`, which would put it in the app.

The list ships in the app ([`commonFoods.json`](../src/domain/common-foods/commonFoods.json)), which is
what people without an account search, offline. After a rebuild, set `BUNDLED_VERSION` (a test
checks it). It's also in `tern.common_foods`, readable by signed-in users, so accounts get a new
list without an app update (`20261007000000_common_foods.sql`). `tern.common_foods_meta` holds a version: a hash of the
list.

[`CommonFoodsProvider`](../src/domain/common-foods/CommonFoodsContext.tsx) uses the copy saved on the phone
straight away, asks for the version, and downloads only when it changed. It never holds the
app back. With no Supabase keys, the app uses a small seed
([`commonFoods.seed.ts`](../src/domain/common-foods/commonFoods.seed.ts)).

## Open Food Facts

Packaged products and barcodes. Free, keyless, no account.

```
https://search.openfoodfacts.org/search?q=...&langs=en&fields=...   (search)
https://world.openfoodfacts.org/api/v2/product/{barcode}.json        (barcode)
```

Search takes 25 products a page. Later pages (`page`, counting from 1, up to the reply's
`page_count`) are fetched only when someone taps "Show more", never ahead of time.

Search asks for products in the app's language (`lang:en`, `lang:es`, `lang:pt`), putting back
accents left out of Spanish and Portuguese words first. It retries in every language only when
nothing came back and the phone had nothing either, since that second request is slow. A
search gives up after 6 s; a barcode lookup waits 10 s.

The data is ODbL, so **credit Open Food Facts in-app**. The credit is in the footer of the Add
food screen and in the store listing. The project runs on donations and asks that you don't
hammer the live API.

Tern caches first pages of search results in memory for the session
([`useFoodSearch.ts`](../src/food/log-food/search/hooks/useFoodSearch.ts), the last 60 queries per source).

## USDA FoodData Central (live)

One USDA key allows about 1,000 requests an hour, so with Supabase configured the app asks
Tern's [`food-search`](../supabase/functions/food-search/index.ts) function instead. The
function holds the key and caches each search and food for everyone
([setup](../supabase/README.md#food-search)).

- The app sends only the query or food id, with the anon key: no sign-in token.
- A cached answer is fresh for 30 days, served stale if USDA fails or rate-limits, and deleted
  after 90.
- The function asks USDA at most 900 times an hour.
- If the function is missing, unreachable or broken, a build with `EXPO_PUBLIC_USDA_API_KEY`
  asks USDA directly ([`usdaRequest.ts`](../src/domain/food/sources/usdaRequest.ts)).

Without Supabase the app needs that key and always asks directly. With neither, USDA is
switched off ([`isUsdaEnabled`](../src/domain/food/sources/usda.ts)). Branded foods are not
searched; packaged products come from Open Food Facts, which the phone asks directly since its
limits are per address.

## What the user sees

One list: [`rankFoods`](../src/domain/food/models/foodRanking.ts) scores every row.

- Name matches come first: exact, then a name plus its detail ("scrambled eggs" for "Egg" ·
  "scrambled"), then the name starting with the query, then word matches, then detail-only matches.
- "And", "with" and similar words, and apostrophes, don't decide a match.
- Shorter, more common names and your own foods rank higher.
- Packaged rows sink when their macros are missing, and rise when the query names their brand.
- Repeats are removed.

The list starts at 30 rows. "Show more" adds 30 below, leaving the rows on screen where they
are: first everything already found (all matching common foods, not just the first 25), then
one more Open Food Facts page per tap. It waits until the first answers are in.

Each row is tagged with its source ("Your food", "Common", "Packaged", "USDA"), then its brand or
detail. It shows no amount, so serving sizes that arrive later don't change the row.

Nothing jumps:

- **While you type:** each new query is ranked afresh. Network results from the last one stay on
  screen, narrowed to the new words. A search remembered from earlier shows at once, ranked afresh.
- **Late results:** [`stableMerge`](../src/domain/food/models/foodRanking.ts) adds them below the
  rows on screen, even when they match better, and keeps a shown row that the new answer leaves
  out. When nothing is on screen yet, they show in rank order. Past 30 rows, they wait behind
  "Show more".
- **Loading:** a thin line in the search field, not a spinner row.
- **A source that fails:** one quiet line with Try again. What was found stays.
- **"No matches":** shown only once every source has answered.

## Amounts and units

Every source gives nutrition per 100 g, so Tern logs by _amount_: a unit and how many. The
units come from the food's household portions (a common food's "large egg" or "cup", an Open
Food Facts product's own serving read as "bar" or "cookie"), plus grams. Switching unit keeps
the weight, and every count steps in quarters.

A bare USDA size ("1 large") is completed with the food's noun ("large egg"), see
[`nounFor`](../src/domain/food/models/measure.ts).

The logged entry keeps its old shape (one serving of exactly what was eaten, so totals and
saved meals are unchanged) and adds a `measure`: per-100 g nutrition, the units on offer, and
the unit and quantity chosen. That is what lets Edit, Recent and saved meals stay in eggs
instead of a fixed label. Entries logged before it have no measure and keep working from their
serving label. The column is added by `20260928000000_food_entry_measure.sql`.
