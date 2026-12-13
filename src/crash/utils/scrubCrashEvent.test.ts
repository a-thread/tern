import type { ErrorEvent } from '@sentry/react-native';
import { ScrubLimits, scrubCrashEvent, scrubMessage } from './scrubCrashEvent';

it.each([
  [
    "Cannot read property 'map' of undefined",
    "Cannot read property 'map' of undefined",
  ],
  ["No food matches 'banana bread'", "No food matches '[data]'"],
  ['Unexpected token "oats"', 'Unexpected token "[data]"'],
  [
    'GET https://world.openfoodfacts.org/search?q=oat+milk failed',
    'GET [url] failed',
  ],
  ['No account for ana@example.com', 'No account for [email]'],
  [
    'Key (name)=(Greek yogurt (plain)) already exists',
    'Key (name)=([data])) already exists',
  ],
  [
    'Weight 182.4 on 2026-12-12 is out of range',
    'Weight N on N is out of range',
  ],
  ['{"message":"duplicate","details":"oatmeal"}', '[data]'],
  ["Can't find variable: foo", "Can't find variable: foo"],
])('scrubs %s', (message, scrubbed) => {
  expect(scrubMessage(message)).toBe(scrubbed);
});

it('cuts a long message', () => {
  expect(scrubMessage('a'.repeat(999))).toHaveLength(
    ScrubLimits.MAX_MESSAGE_LENGTH,
  );
});

it('keeps the crash and leaves everything about the person behind', () => {
  const event: ErrorEvent = {
    type: undefined,
    event_id: 'abc',
    release: 'com.purlieus.tern@0.1.2+7',
    user: { id: 'install-id', email: 'ana@example.com' },
    server_name: 'Ana’s iPhone',
    request: { url: 'https://example.com/?q=oats' },
    breadcrumbs: [{ category: 'console', message: 'searched oats' }],
    extra: { __serialized__: { food: 'oats' } },
    contexts: {
      device: { model: 'Pixel 9', name: 'Ana’s phone', id: 'install-id' },
      app: {
        app_version: '0.1.2',
        device_app_hash: 'hash',
        permissions: { READ_SLEEP: 'granted' },
      },
      os: { name: 'Android', version: '17' },
      state: { state: { type: 'redux', value: { food: 'oats' } } },
    },
    exception: {
      values: [
        {
          type: 'TypeError',
          value: "No food matches 'oats'",
          mechanism: {
            type: 'generic',
            handled: false,
            data: { food: 'oats' },
          },
          stacktrace: {
            frames: [{ function: 'search', lineno: 3, vars: { q: 'oats' } }],
          },
        },
      ],
    },
  };

  const sent = scrubCrashEvent(event);

  expect(JSON.stringify(sent)).not.toMatch(/oats|ana|install-id|hash/i);
  expect(sent.release).toBe(event.release);
  expect(sent.contexts).toEqual({
    device: { model: 'Pixel 9' },
    app: { app_version: '0.1.2' },
    os: { name: 'Android', version: '17' },
  });
  expect(sent.exception?.values?.[0]).toMatchObject({
    type: 'TypeError',
    stacktrace: { frames: [{ function: 'search', lineno: 3 }] },
  });
});
