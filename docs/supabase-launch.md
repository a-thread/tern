# Supabase before the public launch

Tern stays in the project it shares with Lichen and Elysia, in US West (Oregon). Only their owner
uses those two, so splitting them off can wait. Do it if someone else starts using them, or before
big database changes to either. The region can't be changed later without moving Tern.

## Limits to raise

Checked on 4 December 2026. The "Free" column is what the plan gives; check which plans you're on.

| Limit | Free | For launch |
| --- | --- | --- |
| [Supabase plan](https://supabase.com/pricing) | 500 MB, paused after a week without activity | Pro, $25 a month: 8 GB, never paused |
| [Backups](https://supabase.com/docs/guides/platform/backups) | None | Pro: daily, kept 7 days |
| [Auth emails per hour](https://supabase.com/docs/guides/auth/rate-limits) | Set per project; the docs give no default with an email hook | At least 100, in _Authentication → Rate Limits_ |
| [Resend](https://resend.com/docs/knowledge-base/account-quotas-and-limits) | 100 emails a day across all three apps. Past it, emails are refused, not delayed | Pro, $20 a month: 50,000 a month, no daily limit |

## Before launch

- [ ] Run Elysia's pending migration, then deploy Elysia.
- [ ] **API keys:** Supabase is
      [retiring the `anon` and `service_role` keys in early 2027](https://supabase.com/docs/guides/api/api-keys),
      for every app in the project. Create the new keys in the dashboard first, then replace the old
      ones in:
  - Tern: `EXPO_PUBLIC_SUPABASE_ANON_KEY` in EAS and `.env` (the _publishable_ key), before the public
    release
  - the `plus` function, which should read `SUPABASE_SECRET_KEYS`
  - `scripts/publishCommonFoods.ts`: pass the _secret_ key
  - Elysia: the `VITE_API_KEY` GitHub secret and `.env`
  - Lichen: the `SUPABASE_ANON_KEY` GitHub secret, and Lichen for Android

  Turn the old keys off only once nobody is on a build that uses them.
- [ ] **Privacy policy:** add Resend, which receives people's email addresses.
- [ ] Don't delete your own Tern account: it deletes your Elysia recipes and your login for every app.

## Migrations

Run new migrations on the live project in the SQL Editor, **never with `supabase db push`**. The live
tables weren't made with it, so it may run old migrations again, and
`20260927000000_prelaunch_reset.sql` deletes everyone's waypoints and rest days.

`db push` is fine for a new, empty project once the duplicate version `20261117000000` is fixed: rename
`20261117000000_ternary_limits.sql` to `20261117000001_ternary_limits.sql`.
