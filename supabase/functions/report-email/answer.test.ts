import { answerReport } from './answer';

const report = {
  id: 'r1',
  kind: 'member',
  target: 'u1',
  at: '2026-12-02T10:00:00Z',
  reporterId: 'u-me',
  reporter: 'Maya',
  ternary: 'Sunday Swimmers',
  details: null,
};

function deps(res = new Response('{}')) {
  return {
    secret: 's3cret',
    resendKey: 'key',
    from: 'tern@example.com',
    to: 'reports@example.com',
    fetch: jest.fn(async (_url: unknown, _init?: RequestInit) => res),
  };
}

afterEach(() => jest.restoreAllMocks());

it('sends the report through Resend', async () => {
  const d = deps();
  expect(await answerReport('Bearer s3cret', async () => report, d)).toEqual({
    status: 200,
    body: 'ok',
  });
  const [url, init] = d.fetch.mock.calls[0];
  expect(url).toBe('https://api.resend.com/emails');
  expect(JSON.parse(String(init?.body))).toMatchObject({
    from: 'tern@example.com',
    to: 'reports@example.com',
    subject: 'Tern report: a member name',
  });
});

it('turns away a caller without the secret', async () => {
  const d = deps();
  expect((await answerReport('Bearer nope', async () => report, d)).status).toBe(401);
  expect(d.fetch).not.toHaveBeenCalled();
});

it.each([
  ['not a report', async () => ({ id: 'r1' })],
  ['not JSON', async () => JSON.parse('{')],
])('refuses a body that is %s', async (_, body) => {
  const d = deps();
  expect((await answerReport('Bearer s3cret', body, d)).status).toBe(400);
  expect(d.fetch).not.toHaveBeenCalled();
});

it('names the report when Resend cannot be reached', async () => {
  const log = jest.spyOn(console, 'error').mockImplementation(() => {});
  const d = deps();
  d.fetch.mockRejectedValue(new Error('network down'));
  expect((await answerReport('Bearer s3cret', async () => report, d)).status).toBe(502);
  expect(log).toHaveBeenCalledWith(expect.stringContaining('r1'), expect.any(Error));
});

it('answers 502 when Resend refuses, so the failure shows', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  const d = deps(new Response('quota', { status: 429 }));
  expect((await answerReport('Bearer s3cret', async () => report, d)).status).toBe(502);
});
