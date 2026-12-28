// What the `plus` function does with a request, with the database and RevenueCat passed in.

import {
  accountsIn,
  isAccountId,
  isWebhookAuthorized,
  parseWebhook,
  plusFrom,
  stillCounts,
  type Subscriber,
} from './entitlement.ts';

export type PlusDeps = {
  webhookSecret: string;
  /** Rejects when RevenueCat can't say. */
  subscriber: (userId: string) => Promise<Subscriber>;
  userOf: (token: string) => Promise<{ id?: string; error?: string }>;
  /** Where the account's Plus came from, or null without any. Rejects on a failed read. */
  source: (userId: string) => Promise<string | null>;
  expiry: (userId: string) => Promise<{ row: { expiresAt: string | null } | null; error?: unknown }>;
  grant: (userId: string, expiresAt: string | null) => Promise<{ code?: string } | null>;
  /** Takes back a RevenueCat grant. Rejects on failure. */
  revoke: (userId: string) => Promise<void>;
};

type Reply = { status: number; body: string | object };

async function lookUp(userId: string, deps: PlusDeps): Promise<void> {
  const subscriber = await deps.subscriber(userId);
  const plus = plusFrom(subscriber);
  // What RevenueCat said, for the logs: which entitlements it has, and the decision.
  console.log(
    `lookUp ${userId}: entitlements [${Object.keys(subscriber.subscriber?.entitlements ?? {}).join(', ')}] → ${
      plus.entitled ? `plus until ${plus.expiresAt ?? 'no end'}` : 'no plus'
    }`,
  );

  // A grant made by hand outlives whatever the store says.
  if ((await deps.source(userId)) === 'manual') {
    console.log(`lookUp ${userId}: has a manual grant, left as it is`);
    return;
  }

  if (!plus.entitled) return deps.revoke(userId);
  const error = await deps.grant(userId, plus.expiresAt);
  // An id RevenueCat knows but Supabase doesn't (a deleted account) has nowhere to go.
  if (error && error.code !== '23503') throw error;
}

/** The signed-in user a request from the app is for, or null. */
async function caller(authorization: string | null, deps: PlusDeps): Promise<string | null> {
  const token = authorization?.replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const { id, error } = await deps.userOf(token);
  if (error) console.log(`app call refused: ${error}`);
  return !error && isAccountId(id) ? id : null;
}

export async function answerPlus(
  authorization: string | null,
  body: () => Promise<string>,
  deps: PlusDeps,
): Promise<Reply> {
  if (isWebhookAuthorized(authorization, deps.webhookSecret)) {
    const event = parseWebhook(await body());
    if (!event) return { status: 400, body: 'Not a webhook event' };
    const accounts = accountsIn(event);
    console.log(
      `webhook ${event.type ?? '?'} for ${event.app_user_id ?? '?'}: accounts [${accounts.join(', ')}]`,
    );
    for (const userId of accounts) await lookUp(userId, deps);
    return { status: 200, body: 'ok' };
  }

  const userId = await caller(authorization, deps);
  if (!userId) {
    console.log('app call without a valid sign-in: 401');
    return { status: 401, body: 'Unauthorized' };
  }
  console.log(`app call for ${userId}`);
  await lookUp(userId, deps);
  const { row, error } = await deps.expiry(userId);
  // Unread isn't "no Plus": fail, and the app asks the database itself.
  if (error) throw error;
  return {
    status: 200,
    body: {
      entitled: row !== null && stillCounts(row.expiresAt),
      expiresAt: row?.expiresAt ?? null,
    },
  };
}
