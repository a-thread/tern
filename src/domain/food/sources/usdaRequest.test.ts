import { getUsdaPortionsWith, searchUsdaWith } from './usda';
import { usdaAccessFrom, type UsdaAccess } from './usdaRequest';

const proxy = {
  url: 'https://ref.supabase.co/functions/v1/food-search',
  anonKey: 'anon',
};
const both: UsdaAccess = { proxy, key: 'abc123' };
const chicken = {
  foods: [
    {
      fdcId: 1,
      description: 'Chicken breast',
      foodNutrients: [{ nutrientId: 1008, value: 165 }],
    },
  ],
};

const ok = (body: unknown) =>
  ({ ok: true, status: 200, json: async () => body }) as Response;
const failed = (status: number) => ({ ok: false, status }) as Response;

let fetchSpy: jest.SpyInstance;
beforeEach(() => {
  fetchSpy = jest.spyOn(global, 'fetch');
});
afterEach(() => jest.restoreAllMocks());

const urls = () => fetchSpy.mock.calls.map((c) => c[0] as string);
const names = async (access: UsdaAccess) =>
  (await searchUsdaWith('chicken', access)).map((r) => r.name);

describe('usdaAccessFrom', () => {
  it('uses the function when Supabase is configured, whatever follows the origin', () => {
    expect(
      usdaAccessFrom(' https://ref.supabase.co/rest/v1 ', 'anon', ''),
    ).toEqual({ proxy, key: undefined });
  });

  it('has only the key without Supabase', () => {
    expect(usdaAccessFrom(undefined, undefined, 'abc')).toEqual({
      proxy: undefined,
      key: 'abc',
    });
    expect(
      usdaAccessFrom('https://ref.supabase.co', '', undefined).proxy,
    ).toBeUndefined();
  });
});

describe('through the function', () => {
  it('sends only the query and the anon key, never the USDA key', async () => {
    fetchSpy.mockResolvedValueOnce(ok(chicken));
    expect(await names(both)).toEqual(['Chicken breast']);
    const [url, init] = fetchSpy.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(proxy.url);
    expect(JSON.parse(init.body as string)).toEqual({ query: 'chicken' });
    expect(init.headers).toMatchObject({
      apikey: 'anon',
      Authorization: 'Bearer anon',
    });
    expect(JSON.stringify(fetchSpy.mock.calls)).not.toContain('abc123');
  });

  it("asks for a food's details by number", async () => {
    fetchSpy.mockResolvedValueOnce(
      ok({
        fdcId: 2,
        foodPortions: [{ modifier: 'cup', gramWeight: 76 }],
      }),
    );
    expect(await getUsdaPortionsWith('usda-2', { proxy })).toEqual([
      { label: 'cup', grams: 76 },
    ]);
    const [, init] = fetchSpy.mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(init.body as string)).toEqual({ fdcId: 2 });
  });

  it('cuts a very long query to what the function takes', async () => {
    fetchSpy.mockResolvedValueOnce(ok({ foods: [] }));
    await searchUsdaWith('a'.repeat(300), { proxy });
    const [, init] = fetchSpy.mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(init.body as string).query).toHaveLength(100);
  });

  it.each([401, 404, 500, 503])(
    'falls back to USDA with the key after a %i',
    async (status) => {
      fetchSpy
        .mockResolvedValueOnce(failed(status))
        .mockResolvedValueOnce(ok(chicken));
      expect(await names(both)).toEqual(['Chicken breast']);
      expect(urls()[1]).toContain('api.nal.usda.gov');
    },
  );

  it('falls back when the function cannot be reached', async () => {
    fetchSpy
      .mockRejectedValueOnce(new TypeError('offline'))
      .mockResolvedValueOnce(ok(chicken));
    expect(await names(both)).toEqual(['Chicken breast']);
  });

  it('does not go around the function when it says to wait', async () => {
    fetchSpy.mockResolvedValueOnce(failed(429));
    await expect(names(both)).rejects.toMatchObject({ status: 429 });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('is quietly empty when not deployed and there is no key', async () => {
    fetchSpy.mockResolvedValue(failed(404));
    expect(await names({ proxy })).toEqual([]);
    expect(await getUsdaPortionsWith('usda-2', { proxy })).toEqual([]);
  });

  it('reports an outage when there is no key to fall back on', async () => {
    fetchSpy.mockResolvedValueOnce(failed(502));
    await expect(names({ proxy })).rejects.toMatchObject({ status: 502 });
  });

  it('does not fall back for a search the user has moved on from', async () => {
    const ctrl = new AbortController();
    ctrl.abort();
    fetchSpy.mockRejectedValueOnce(new Error('aborted'));
    await expect(searchUsdaWith('chicken', both, ctrl.signal)).rejects.toThrow(
      'aborted',
    );
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
});
