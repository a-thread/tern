import { signJwt } from './jwt';
import type { PlayListing } from './storeListing';

const API =
  'https://androidpublisher.googleapis.com/androidpublisher/v3/applications';

type ServiceAccount = {
  client_email: string;
  private_key: string;
  token_uri?: string;
};

async function accessToken(account: ServiceAccount): Promise<string> {
  const tokenUri = account.token_uri ?? 'https://oauth2.googleapis.com/token';
  const now = Math.floor(Date.now() / 1000);
  const assertion = signJwt(
    { alg: 'RS256', typ: 'JWT' },
    {
      iss: account.client_email,
      scope: 'https://www.googleapis.com/auth/androidpublisher',
      aud: tokenUri,
      iat: now,
      exp: now + 600,
    },
    account.private_key,
  );
  const res = await fetch(tokenUri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });
  if (!res.ok)
    throw new Error(`Google sign-in failed: ${res.status} ${await res.text()}`);
  return ((await res.json()) as { access_token: string }).access_token;
}

/** Writes every language's listing in one edit, so Play gets all of them or none. */
export async function pushPlayListings(
  packageName: string,
  serviceAccountJson: string,
  listings: Record<string, PlayListing>,
): Promise<void> {
  const token = await accessToken(
    JSON.parse(serviceAccountJson) as ServiceAccount,
  );
  const call = async (method: string, path: string, body?: unknown) => {
    const res = await fetch(`${API}/${packageName}/${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!res.ok)
      throw new Error(
        `Google Play ${method} ${path}: ${res.status} ${await res.text()}`,
      );
    return res.json() as Promise<{ id?: string }>;
  };

  const { id } = await call('POST', 'edits', {});
  for (const [language, listing] of Object.entries(listings)) {
    await call('PUT', `edits/${id}/listings/${language}`, {
      language,
      ...listing,
    });
    console.log(`Google Play ${language}: listing updated`);
  }
  await call('POST', `edits/${id}:commit`);
  console.log('Google Play: changes committed');
}
