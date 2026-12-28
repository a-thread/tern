import { answerPlus, type PlusDeps } from './answer';

const ME = '6f1c2a3b-4d5e-4f60-8a71-92b3c4d5e6f7';
const SECRET = 's3cret';
const END = '2999-01-01T00:00:00Z';

function deps(overrides: Partial<PlusDeps> = {}) {
  return {
    webhookSecret: SECRET,
    subscriber: jest.fn(async () => ({
      subscriber: { entitlements: { plus: { expires_date: END } } },
    })),
    userOf: jest.fn(async () => ({ id: ME })),
    source: jest.fn(async () => null),
    expiry: jest.fn(async () => ({ row: { expiresAt: END } })),
    grant: jest.fn(async () => null),
    revoke: jest.fn(async () => {}),
    ...overrides,
  } satisfies PlusDeps;
}

const webhook = async () => JSON.stringify({ event: { app_user_id: ME } });
const unread = async (): Promise<string> => {
  throw new Error('the body was read');
};

beforeEach(() => jest.spyOn(console, 'log').mockImplementation(() => {}));
afterEach(() => jest.restoreAllMocks());

describe('a webhook', () => {
  it('records Plus for the accounts it names', async () => {
    const d = deps();
    expect(await answerPlus(SECRET, webhook, d)).toEqual({ status: 200, body: 'ok' });
    expect(d.grant).toHaveBeenCalledWith(ME, END);
  });

  it('takes Plus back when RevenueCat has none', async () => {
    const d = deps({ subscriber: async () => ({}) });
    await answerPlus(SECRET, webhook, d);
    expect(d.revoke).toHaveBeenCalledWith(ME);
    expect(d.grant).not.toHaveBeenCalled();
  });

  it('leaves a grant made by hand', async () => {
    const d = deps({ source: async () => 'manual' });
    await answerPlus(SECRET, webhook, d);
    expect(d.grant).not.toHaveBeenCalled();
    expect(d.revoke).not.toHaveBeenCalled();
  });

  it('passes over an account Supabase does not have', async () => {
    const d = deps({ grant: async () => ({ code: '23503' }) });
    expect((await answerPlus(SECRET, webhook, d)).status).toBe(200);
  });

  it('rejects on any other failed write, so it is retried', async () => {
    const d = deps({ grant: async () => ({ code: '500' }) });
    await expect(answerPlus(SECRET, webhook, d)).rejects.toEqual({ code: '500' });
  });

  it.each(['subscriber', 'source', 'revoke'] as const)(
    'rejects when %s fails, so it is retried',
    async (call) => {
      const fail = async () => {
        throw new Error('down');
      };
      const d = deps({ subscriber: async () => ({}), [call]: fail });
      await expect(answerPlus(SECRET, webhook, d)).rejects.toThrow('down');
    },
  );

  it('refuses a body that is not an event', async () => {
    const d = deps();
    expect((await answerPlus(SECRET, async () => '{}', d)).status).toBe(400);
    expect(d.subscriber).not.toHaveBeenCalled();
  });
});

describe('a call from the app', () => {
  it('looks up the signed-in account and says whether it has Plus', async () => {
    const d = deps();
    expect(await answerPlus('Bearer token', unread, d)).toEqual({
      status: 200,
      body: { entitled: true, expiresAt: END },
    });
    expect(d.userOf).toHaveBeenCalledWith('token');
    expect(d.grant).toHaveBeenCalledWith(ME, END);
  });

  it('says no Plus without a record', async () => {
    const d = deps({ expiry: async () => ({ row: null }) });
    expect((await answerPlus('Bearer token', unread, d)).body).toEqual({
      entitled: false,
      expiresAt: null,
    });
  });

  it('rejects, rather than saying no Plus, when its record cannot be read', async () => {
    const d = deps({ expiry: async () => ({ row: null, error: { code: '500' } }) });
    await expect(answerPlus('Bearer token', unread, d)).rejects.toEqual({ code: '500' });
  });

  it.each([
    ['no token', null, {}],
    ['a refused token', 'Bearer old', { userOf: async () => ({ error: 'expired' }) }],
    ['no account id', 'Bearer odd', { userOf: async () => ({ id: 'nobody' }) }],
  ])('is turned away with %s', async (_, authorization, overrides) => {
    const d = deps(overrides);
    expect((await answerPlus(authorization, unread, d)).status).toBe(401);
    expect(d.subscriber).not.toHaveBeenCalled();
  });
});
