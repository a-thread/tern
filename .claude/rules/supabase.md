---
paths:
  - 'supabase/**/*'
---

# Supabase

## Migrations

- Never edit a migration that has been run. Add a new file with a later timestamp.
- Never run one yourself, and never use `supabase db push` on the live project. Aiden runs each in the
  SQL Editor (`supabase/README.md`).
- Old app versions stay on phones, so a migration has to work with them too: new columns are nullable
  or have a default, and renames and drops wait until no supported version uses the old name.
- Every table has row-level security. Work out whose row it is from `auth.uid()`, never from a value
  the app sent.
- A `security definer` function sets `search_path = ''` and revokes execute from `public` and `anon`.
- A table the phone keeps too also needs a step in `localSchema.ts` and an entry in `dataTables.ts`.

## Edge Functions

- `index.ts` only reads the request, checks it and answers. The logic goes in a plain module beside
  it, with a test.
- Check who is calling before doing anything, and reject a malformed body. A function that is public
  on purpose says so at the top and limits its own use.
- All of them deploy with `--no-verify-jwt`, because they check their own callers.
- When a call to another service fails, answer with a 5xx so the caller can retry. If nothing will
  retry it, record what wasn't sent.
- Never log what someone searched for, ate or recorded.
