/**
 * Sends docs/store-listing.md to Google Play and App Store Connect. CI runs it on each merge that
 * changes the listing (.github/workflows/store-listing.yml).
 *
 *   npx tsx scripts/pushStoreListing.ts --check          parse and check limits only
 *   PLAY_SERVICE_ACCOUNT_JSON=... npx tsx scripts/pushStoreListing.ts --play
 *   ASC_API_KEY_ID=... ASC_API_ISSUER_ID=... ASC_API_KEY_P8=... \
 *     npx tsx scripts/pushStoreListing.ts --app-store
 */
import { readFileSync } from 'node:fs';

import { pushAppStoreListings } from './storeListing/appStoreConnect';
import { pushPlayListings } from './storeListing/googlePlay';
import {
  listingProblems,
  parseStoreListings,
} from './storeListing/storeListing';

class StoreApp {
  static readonly PACKAGE = 'com.purlieus.tern';
  /** `submit.production.ios.ascAppId` in eas.json. */
  static readonly APP_STORE_ID = '6829564936';
}

const need = (name: string, value: string | undefined) => {
  if (!value) throw new Error(`Set ${name}`);
  return value;
};

async function main(args: string[]) {
  const listings = parseStoreListings(
    readFileSync('docs/store-listing.md', 'utf8'),
  );
  const problems = listingProblems(listings);
  if (problems.length)
    throw new Error(`docs/store-listing.md:\n${problems.join('\n')}`);
  console.log(
    `Listing OK: Google Play ${Object.keys(listings.play).join(', ')}; App Store ${Object.keys(listings.appStore).join(', ')}`,
  );

  if (args.includes('--play'))
    await pushPlayListings(
      StoreApp.PACKAGE,
      need('PLAY_SERVICE_ACCOUNT_JSON', process.env.PLAY_SERVICE_ACCOUNT_JSON),
      listings.play,
    );
  if (args.includes('--app-store'))
    await pushAppStoreListings(
      StoreApp.APP_STORE_ID,
      {
        keyId: need('ASC_API_KEY_ID', process.env.ASC_API_KEY_ID),
        issuerId: need('ASC_API_ISSUER_ID', process.env.ASC_API_ISSUER_ID),
        privateKey: need('ASC_API_KEY_P8', process.env.ASC_API_KEY_P8),
      },
      listings.appStore,
    );
}

main(process.argv.slice(2)).catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
