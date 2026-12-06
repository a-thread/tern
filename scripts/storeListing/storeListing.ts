/**
 * Reads docs/store-listing.md into the fields each store takes, per language. Pure: no network,
 * so it tests without the stores.
 */

export enum Store {
  Play = 'play',
  AppStore = 'appStore',
}

export type PlayListing = {
  title: string;
  shortDescription: string;
  fullDescription: string;
};

export type AppStoreListing = {
  name: string;
  subtitle: string;
  promotionalText: string;
  keywords: string;
  description: string;
  supportUrl: string;
  privacyPolicyUrl: string;
  marketingUrl?: string;
  whatsNew?: string;
  copyright?: string;
};

export type StoreListings = {
  play: Record<string, PlayListing>;
  appStore: Record<string, AppStoreListing>;
};

/** Which store and language each top-level heading is, in the store's own locale codes. */
export class ListingSections {
  static readonly BY_HEADING: Record<string, { store: Store; locale: string }> =
    {
      'Google Play': { store: Store.Play, locale: 'en-US' },
      'Google Play: Spanish (es-419)': { store: Store.Play, locale: 'es-419' },
      'Google Play: Portuguese (pt-BR)': { store: Store.Play, locale: 'pt-BR' },
      'App Store': { store: Store.AppStore, locale: 'en-US' },
      'App Store: Spanish (Mexico)': { store: Store.AppStore, locale: 'es-MX' },
      'App Store: Portuguese (Brazil)': {
        store: Store.AppStore,
        locale: 'pt-BR',
      },
    };

  static readonly PLAY_FIELDS: Record<string, keyof PlayListing> = {
    'App name': 'title',
    'Short description': 'shortDescription',
    'Full description': 'fullDescription',
  };

  static readonly APP_STORE_FIELDS: Record<string, keyof AppStoreListing> = {
    Name: 'name',
    Subtitle: 'subtitle',
    'Promotional text': 'promotionalText',
    Keywords: 'keywords',
    Description: 'description',
    'Support URL': 'supportUrl',
    'Privacy Policy URL': 'privacyPolicyUrl',
    'Marketing URL': 'marketingUrl',
    "What's New": 'whatsNew',
    Copyright: 'copyright',
  };
}

/** Each store's character limits. */
export class ListingLimits {
  static readonly PLAY: Record<keyof PlayListing, number> = {
    title: 30,
    shortDescription: 80,
    fullDescription: 4000,
  };

  static readonly APP_STORE: Partial<Record<keyof AppStoreListing, number>> = {
    name: 30,
    subtitle: 30,
    promotionalText: 170,
    keywords: 100,
    description: 4000,
    whatsNew: 4000,
  };
}

const PLAY_REQUIRED = Object.values(ListingSections.PLAY_FIELDS);
const APP_STORE_REQUIRED: (keyof AppStoreListing)[] = [
  'name',
  'subtitle',
  'promotionalText',
  'keywords',
  'description',
  'supportUrl',
  'privacyPolicyUrl',
];

/** "Short description (80 characters max)" → "Short description". */
const fieldName = (heading: string) =>
  heading.replace(/\s*\(.*\)\s*$/, '').trim();

/** A body that's one italic line, like "_Leave blank for now._", is a note, not a value. */
const isNote = (body: string) => /^_[^\n]+_$/.test(body);

/** Characters as the stores count them: an emoji or accented letter is one. */
export const lengthOf = (text: string) => [...text].length;

export function parseStoreListings(markdown: string): StoreListings {
  const listings: StoreListings = { play: {}, appStore: {} };
  let section: { store: Store; locale: string } | undefined;
  let field: string | undefined;
  let body: string[] = [];

  const flush = () => {
    if (section && field) {
      const text = body.join('\n').trim();
      if (text && !isNote(text))
        setField(listings, section.store, section.locale, field, text);
    }
    body = [];
  };

  for (const line of markdown.replace(/\r\n/g, '\n').split('\n')) {
    if (line.startsWith('# ')) {
      flush();
      section = ListingSections.BY_HEADING[line.slice(2).trim()];
      field = undefined;
    } else if (line.startsWith('## ')) {
      flush();
      field = fieldName(line.slice(3));
    } else {
      body.push(line);
    }
  }
  flush();
  return listings;
}

function setField(
  listings: StoreListings,
  store: Store,
  locale: string,
  field: string,
  text: string,
) {
  if (store === Store.Play) {
    const key = ListingSections.PLAY_FIELDS[field];
    if (!key)
      throw new Error(`Google Play (${locale}) has no field "${field}"`);
    listings.play[locale] = { ...listings.play[locale], [key]: text };
  } else {
    const key = ListingSections.APP_STORE_FIELDS[field];
    if (!key) throw new Error(`App Store (${locale}) has no field "${field}"`);
    listings.appStore[locale] = { ...listings.appStore[locale], [key]: text };
  }
}

/** Everything wrong with the listings: a missing field, or one over its store's limit. */
export function listingProblems(listings: StoreListings): string[] {
  const problems: string[] = [];
  const check = (
    where: string,
    values: Record<string, string | undefined>,
    required: string[],
    limits: Record<string, number | undefined>,
  ) => {
    for (const key of required)
      if (!values[key]) problems.push(`${where}: ${key} is missing`);
    for (const [key, value] of Object.entries(values)) {
      const limit = limits[key];
      if (value && limit && lengthOf(value) > limit)
        problems.push(
          `${where}: ${key} is ${lengthOf(value)} characters, over ${limit}`,
        );
    }
  };
  for (const [locale, listing] of Object.entries(listings.play))
    check(`Google Play ${locale}`, listing, PLAY_REQUIRED, ListingLimits.PLAY);
  for (const [locale, listing] of Object.entries(listings.appStore))
    check(
      `App Store ${locale}`,
      listing,
      APP_STORE_REQUIRED,
      ListingLimits.APP_STORE,
    );
  return problems;
}
