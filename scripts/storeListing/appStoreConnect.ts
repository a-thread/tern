import { signJwt } from './jwt';
import type { AppStoreListing } from './storeListing';

const API = 'https://api.appstoreconnect.apple.com/v1';

export type AppStoreKey = {
  keyId: string;
  issuerId: string;
  privateKey: string;
};

type Resource = {
  id: string;
  attributes: Record<string, string | null | undefined>;
};

/** States where Apple no longer lets the listing change (in review, live, or replaced). */
const LOCKED = new Set([
  'ACCEPTED',
  'IN_REVIEW',
  'WAITING_FOR_REVIEW',
  'PENDING_RELEASE',
  'PENDING_APPLE_RELEASE',
  'PENDING_DEVELOPER_RELEASE',
  'PROCESSING_FOR_APP_STORE',
  'READY_FOR_DISTRIBUTION',
  'READY_FOR_SALE',
  'REPLACED_WITH_NEW_INFO',
]);

const stateOf = (r: Resource) =>
  r.attributes.state ??
  r.attributes.appVersionState ??
  r.attributes.appStoreState ??
  '';

const editable = (resources: Resource[]) =>
  resources.find((r) => !LOCKED.has(stateOf(r)));

/** Drops fields with no value, so an unset field is left as it is in App Store Connect. */
const only = <T extends object>(fields: T) =>
  Object.fromEntries(
    Object.entries(fields).filter(([, v]) => v !== undefined && v !== ''),
  );

export async function pushAppStoreListings(
  appId: string,
  key: AppStoreKey,
  listings: Record<string, AppStoreListing>,
): Promise<void> {
  const now = Math.floor(Date.now() / 1000);
  const token = signJwt(
    { alg: 'ES256', kid: key.keyId, typ: 'JWT' },
    // Apple refuses tokens that live longer than 20 minutes.
    { iss: key.issuerId, iat: now, exp: now + 1200, aud: 'appstoreconnect-v1' },
    key.privateKey,
  );
  const call = async (method: string, path: string, body?: unknown) => {
    const res = await fetch(`${API}/${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!res.ok)
      throw new Error(
        `App Store Connect ${method} ${path}: ${res.status} ${await res.text()}`,
      );
    return (res.status === 204 ? {} : await res.json()) as {
      data: Resource[] | Resource;
    };
  };
  const list = async (path: string) =>
    (await call('GET', path)).data as Resource[];

  /** Updates each language's localization of `parent`, adding the ones that don't exist yet. */
  const localize = async (
    type: 'appInfoLocalizations' | 'appStoreVersionLocalizations',
    parent: { type: 'appInfo' | 'appStoreVersion'; plural: string; id: string },
    fieldsFor: (listing: AppStoreListing) => Record<string, string | undefined>,
  ) => {
    const existing = await list(
      `${parent.plural}/${parent.id}/${type}?limit=50`,
    );
    for (const [locale, listing] of Object.entries(listings)) {
      const attributes = only(fieldsFor(listing));
      const current = existing.find((r) => r.attributes.locale === locale);
      if (current) {
        await call('PATCH', `${type}/${current.id}`, {
          data: { type, id: current.id, attributes },
        });
      } else {
        await call('POST', type, {
          data: {
            type,
            attributes: { locale, ...attributes },
            relationships: {
              [parent.type]: { data: { type: parent.plural, id: parent.id } },
            },
          },
        });
      }
      console.log(`App Store ${locale}: ${type} updated`);
    }
  };

  const appInfo = editable(await list(`apps/${appId}/appInfos`));
  if (appInfo) {
    await localize(
      'appInfoLocalizations',
      { type: 'appInfo', plural: 'appInfos', id: appInfo.id },
      (l) => ({
        name: l.name,
        subtitle: l.subtitle,
        privacyPolicyUrl: l.privacyPolicyUrl,
      }),
    );
  } else {
    console.log(
      '::notice::App Store: no editable app info, so name and subtitle are unchanged',
    );
  }

  const version = editable(
    await list(`apps/${appId}/appStoreVersions?filter[platform]=IOS&limit=10`),
  );
  if (!version) {
    console.log(
      '::notice::App Store: no version being prepared, so description and keywords are unchanged. Create the next version in App Store Connect, then run this again.',
    );
    return;
  }
  const copyright = Object.values(listings).find((l) => l.copyright)?.copyright;
  if (copyright)
    await call('PATCH', `appStoreVersions/${version.id}`, {
      data: {
        type: 'appStoreVersions',
        id: version.id,
        attributes: { copyright },
      },
    });
  await localize(
    'appStoreVersionLocalizations',
    { type: 'appStoreVersion', plural: 'appStoreVersions', id: version.id },
    (l) => ({
      description: l.description,
      keywords: l.keywords,
      promotionalText: l.promotionalText,
      supportUrl: l.supportUrl,
      marketingUrl: l.marketingUrl,
      whatsNew: l.whatsNew,
    }),
  );
}
