# Tern docs

Start at the [project README](../README.md) for what Tern is. These are the working
documents.

| Document                                       | What's in it                                                        |
| ---------------------------------------------- | ------------------------------------------------------------------- |
| [architecture.md](architecture.md)             | folder layout, the repository pattern, the waypoints ledger, schema |
| [design.md](design.md)                         | the palette rule, the design commitments, the earning rules         |
| [journey-route-sources.md](journey-route-sources.md) | where the migration route, its distances and stop facts come from |
| [health-connect.md](health-connect.md)         | Android steps: turning it on, what's configured, Play review        |
| [food-search.md](food-search.md)               | Open Food Facts and USDA, caching, attribution                      |
| [translation.md](translation.md)               | how Tern is translated into Spanish and Portuguese                  |
| [ternaries.md](ternaries.md)                   | friends who fly together: the design, earning, what must never happen |
| [RELEASING.md](RELEASING.md)                   | EAS builds, the GitHub workflow, submitting to Play                 |
| [store-listing.md](store-listing.md)           | the Play and App Store copy in English, Spanish and Portuguese      |
| [../supabase/README.md](../supabase/README.md) | setting up a Supabase project, migrations, what each table holds    |

## Hosted pages

The app and the store listings link to these pages at `https://purlieus.dev/tern/`, which is the
Purlieus site (`a-thread/purlieus`). That repository keeps a copy of everything here except the
Markdown files. Merging a change to a page into `main` updates that copy, so it changes what people
see: the [Publish pages](../.github/workflows/publish-pages.yml) workflow asks `purlieus` to copy the
pages. It uses the `PURLIEUS_SYNC_TOKEN` secret, a fine-grained token for `a-thread/purlieus` with
"Actions: Read and write". If the token expires the workflow fails; replace the secret, then run it
again:

```powershell
gh workflow run publish-pages.yml --repo a-thread/tern
```

This repository's own GitHub Pages also serves the folder, at `https://a-thread.github.io/tern/`,
but unstyled: the pages share the company site's `/styles.css` and fonts. Tern's own images are in
`assets/img/`. Each page has its own header and
footer, so a change to one goes in all of them (and in the Purlieus home and 404 pages).

- `index.html` — Tern's page: who it's for, features, store links
- `privacy/` — the privacy policy, with Spanish and Portuguese in `privacy/es/` and `privacy/pt/`
- `support/` — support (the App Store's Support URL), with `support/es/` and `support/pt/`
- `delete-account/` — how to delete an account, which Google Play requires (Apple wants it in the app, which it is), with `es/` and `pt/`
- `delete-data/` — how to delete your data, with `es/` and `pt/`
- `delete-account.html`, `delete-data.html` — redirects from the old addresses
- `test.html` — how to join the closed test (Android) and TestFlight (iPhone), linked from social posts; its images are in `assets/testers/`

## Still to do

- The App Store listing (screenshots, App Privacy, review notes) — see [RELEASING.md](RELEASING.md#iphone)
