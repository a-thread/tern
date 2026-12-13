import { usdaFoodToResult, usdaPortions, type UsdaFood } from '../../../src/domain/food/sources/usda';
import { UsdaApi } from '../../../src/domain/food/sources/usdaRequest';
import {
  answerFood,
  cacheKey,
  FoodSearchRules,
  parseRequest,
  trimAnswer,
  upstreamRequest,
  type Cached,
  type Deps,
} from './usdaCache';

const NOW = Date.parse('2026-12-12T12:00:00Z');
const daysAgo = (days: number) => new Date(NOW - days * 86_400_000).toISOString();
const found = { foods: [{ fdcId: 1, description: 'Apple, raw' }] };
const stale: Cached = { answer: { foods: [] }, fetchedAt: daysAgo(40) };

const usda = (body: unknown, status = 200) =>
  ({ ok: status < 300, status, json: async () => body }) as Response;

const deps = (over: Partial<Deps> = {}) => ({
  apiKey: 'secret',
  read: jest.fn(async (): Promise<Cached | null> => null),
  write: jest.fn(async () => {}),
  claim: jest.fn(async () => true),
  fetch: jest.fn(async () => usda(found)),
  now: () => NOW,
  ...over,
});

const apple = { query: 'apple' };

describe('parseRequest', () => {
  const parse = (body: unknown) => parseRequest(JSON.stringify(body));

  it('normalises a query, so spellings of one search share a row', () => {
    expect(parse({ query: '  Chicken\t\n BREAST ' })).toEqual({ query: 'chicken breast' });
    expect(cacheKey({ query: 'chicken breast' })).toBe('search:chicken breast');
  });

  it('takes a food id', () => {
    expect(parse({ fdcId: 171689 })).toEqual({ fdcId: 171689 });
    expect(cacheKey({ fdcId: 171689 })).toBe('food:171689');
  });

  it.each([
    {},
    null,
    [],
    'apple',
    { query: 'a' },
    { query: ' ' },
    { query: 'a'.repeat(101) },
    { query: 5 },
    { query: 'apple', pageSize: 200 },
    { query: 'apple', api_key: 'x' },
    { fdcId: '5' },
    { fdcId: 0 },
    { fdcId: 1.5 },
    { fdcId: 1e12 },
  ])('refuses %j', (body) => {
    expect(parse(body)).toBeNull();
  });

  it('refuses what is not JSON, or too big to read', () => {
    expect(parseRequest('nope')).toBeNull();
    expect(parseRequest(`{"query":"apple"${' '.repeat(2000)}}`)).toBeNull();
  });
});

describe('upstreamRequest', () => {
  it('asks for what the app asks for directly, with the key in a header', () => {
    const { url, init } = upstreamRequest(apple, 'secret');
    expect(url).toBe(UsdaApi.SEARCH_URL);
    expect(JSON.parse(init.body as string)).toEqual({
      query: 'apple',
      dataType: UsdaApi.DATA_TYPES,
      pageSize: UsdaApi.PAGE_SIZE,
    });
    expect(init.headers).toMatchObject({ 'X-Api-Key': 'secret' });
    expect(upstreamRequest({ fdcId: 7 }, 'secret').url).toBe(`${UsdaApi.DETAIL_URL}/7`);
  });

  it('allows as long a query as the app sends', () => {
    expect(FoodSearchRules.QUERY_MAX).toBe(UsdaApi.QUERY_MAX);
  });
});

describe('trimAnswer', () => {
  const food = {
    fdcId: 1,
    description: 'Oats',
    dataType: 'SR Legacy',
    score: 900,
    foodNutrients: [
      { nutrientId: 1008, value: 379, nutrientName: 'Energy' },
      { nutrientId: 1003, value: 13 },
      { nutrientNumber: '291', value: 10 },
      { nutrientId: 1093, nutrientNumber: '307', value: 6 },
    ],
    foodMeasures: [{ disseminationText: '1 cup', gramWeight: 81, rank: 1, id: 4 }],
    foodPortions: [
      { amount: 1, modifier: 'tbsp', gramWeight: 6, measureUnit: { name: 'undetermined', id: 9999 } },
    ],
  };

  it('keeps everything the app reads and drops the rest', () => {
    const [kept] = (trimAnswer(apple, { totalHits: 9, foods: [food] }) as { foods: UsdaFood[] })
      .foods;
    expect(usdaFoodToResult(kept)).toEqual(usdaFoodToResult(food));
    expect(usdaPortions(kept)).toEqual(usdaPortions(food));
    expect(JSON.stringify(kept)).not.toMatch(/score|nutrientName|1093|9999/);
  });

  it('keeps a food’s own portions', () => {
    const kept = trimAnswer({ fdcId: 1 }, { ...food, inputFoods: [] }) as UsdaFood;
    expect(usdaPortions(kept)).toEqual(usdaPortions(food));
    expect(kept).not.toHaveProperty('inputFoods');
  });

  it('refuses an answer that is not the one asked for', () => {
    expect(trimAnswer(apple, { error: 'no' })).toBeNull();
    expect(trimAnswer({ fdcId: 1 }, {})).toBeNull();
    expect(trimAnswer(apple, null)).toBeNull();
  });
});

describe('answerFood', () => {
  it('asks USDA once and keeps the answer', async () => {
    const d = deps();
    expect(await answerFood(apple, d)).toEqual({ status: 200, body: found });
    expect(d.write).toHaveBeenCalledWith('search:apple', found);
  });

  it('answers from a fresh row without asking USDA or counting', async () => {
    const d = deps({ read: jest.fn(async () => ({ answer: found, fetchedAt: daysAgo(29) })) });
    expect((await answerFood(apple, d)).body).toBe(found);
    expect(d.claim).not.toHaveBeenCalled();
    expect(d.fetch).not.toHaveBeenCalled();
  });

  it('replaces a stale row when USDA answers', async () => {
    const d = deps({ read: jest.fn(async () => stale) });
    expect((await answerFood(apple, d)).body).toEqual(found);
    expect(d.write).toHaveBeenCalled();
  });

  const troubles: [string, Partial<Deps>, number][] = [
    ['USDA is rate limiting', { fetch: jest.fn(async () => usda({}, 429)) }, 429],
    ['USDA is down', { fetch: jest.fn(async () => usda({}, 500)) }, 502],
    ['USDA cannot be reached', { fetch: jest.fn(async () => Promise.reject(new Error('x'))) }, 502],
    ['the hour’s calls are used up', { claim: jest.fn(async () => false) }, 429],
    ['the key is not set', { apiKey: undefined }, 503],
  ];

  it.each(troubles)('serves a stale row when %s, else says so', async (_, over, status) => {
    const old = deps({ ...over, read: jest.fn(async () => stale) });
    expect(await answerFood(apple, old)).toEqual({ status: 200, body: stale.answer });
    const none = deps(over);
    expect((await answerFood(apple, none)).status).toBe(status);
    expect(none.write).not.toHaveBeenCalled();
  });

  it('does not ask USDA once the calls are used up', async () => {
    const d = deps({ claim: jest.fn(async () => false) });
    await answerFood(apple, d);
    expect(d.fetch).not.toHaveBeenCalled();
  });

  it('still answers when the row cannot be saved', async () => {
    const d = deps({ write: jest.fn(async () => Promise.reject(new Error('full'))) });
    expect((await answerFood(apple, d)).status).toBe(200);
  });

  it('remembers a food USDA does not have as having no portions', async () => {
    const d = deps({ fetch: jest.fn(async () => usda({}, 404)) });
    expect(await answerFood({ fdcId: 5 }, d)).toEqual({
      status: 200,
      body: { fdcId: 5, foodPortions: [] },
    });
    expect(d.write).toHaveBeenCalled();
  });
});
