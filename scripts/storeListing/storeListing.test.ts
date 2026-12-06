import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { lengthOf, listingProblems, parseStoreListings } from './storeListing';

const doc = readFileSync(
  join(__dirname, '../../docs/store-listing.md'),
  'utf8',
);
const listings = parseStoreListings(doc);

describe('docs/store-listing.md', () => {
  it('has every language for both stores', () => {
    expect(Object.keys(listings.play).sort()).toEqual([
      'en-US',
      'es-419',
      'pt-BR',
    ]);
    expect(Object.keys(listings.appStore).sort()).toEqual([
      'en-US',
      'es-MX',
      'pt-BR',
    ]);
  });

  it('fills every field the stores need, each within its limit', () => {
    expect(listingProblems(listings)).toEqual([]);
  });

  it('sends no notes and no markdown', () => {
    const values = [
      ...Object.values(listings.play),
      ...Object.values(listings.appStore),
    ].flatMap((listing) => Object.values(listing) as string[]);
    for (const value of values) {
      expect(value).not.toMatch(/^_.*_$/);
      expect(value).not.toMatch(/\*\*|^#/m);
    }
    expect(listings.appStore['en-US'].marketingUrl).toBeUndefined();
    expect(listings.appStore['en-US'].whatsNew).toBeUndefined();
  });

  it('keeps keywords as the App Store wants them: commas, no spaces', () => {
    for (const { keywords } of Object.values(listings.appStore))
      expect(keywords).not.toMatch(/,\s/);
  });
});

describe('parseStoreListings', () => {
  const md = [
    '# Store listing',
    'Intro text that is not a field.',
    '# Google Play',
    '## App name',
    '',
    'Tern',
    '',
    '## Short description (80 characters max)',
    '',
    'Short',
    '',
    '## Full description (4000 characters max)',
    '',
    'First paragraph.',
    '',
    '• A bullet',
    '• Another',
    '# Somewhere else',
    '## App name',
    'Ignored',
  ].join('\r\n');

  it('reads fields under known headings, keeping line breaks and ignoring the rest', () => {
    expect(parseStoreListings(md)).toEqual({
      play: {
        'en-US': {
          title: 'Tern',
          shortDescription: 'Short',
          fullDescription: 'First paragraph.\n\n• A bullet\n• Another',
        },
      },
      appStore: {},
    });
  });

  it('rejects a field the store does not have', () => {
    expect(() => parseStoreListings('# Google Play\n## Subtitle\nx')).toThrow(
      'Google Play (en-US) has no field "Subtitle"',
    );
  });

  it('reports what is missing or too long', () => {
    const problems = listingProblems({
      play: {
        'en-US': {
          title: 'x'.repeat(31),
          shortDescription: 'ok',
          fullDescription: '',
        },
      },
      appStore: {},
    });
    expect(problems).toEqual([
      'Google Play en-US: fullDescription is missing',
      'Google Play en-US: title is 31 characters, over 30',
    ]);
  });

  it('counts an accented letter or emoji as one character', () => {
    expect(lengthOf('día 🐦')).toBe(5);
  });
});
