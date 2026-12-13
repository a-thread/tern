-- USDA answers kept for everyone by the `food-search` Edge Function, so one API key goes much
-- further. A row is a normalised search or a food id and what USDA said: nothing about who
-- asked. Only the function (service_role) can reach any of it.

create table if not exists tern.food_search_cache (
  key        text primary key check (char_length(key) between 1 and 200),
  answer     jsonb not null check (jsonb_typeof(answer) = 'object'),
  fetched_at timestamptz not null default now()
);

create index if not exists food_search_cache_fetched_idx on tern.food_search_cache (fetched_at);

-- How many times USDA has been asked in each hour, for the function's cap.
create table if not exists tern.usda_calls (
  window_start timestamptz primary key,
  calls        integer not null
);

-- RLS with no policies: nobody but service_role, which bypasses it.
alter table tern.food_search_cache enable row level security;
alter table tern.usda_calls enable row level security;
revoke all on tern.food_search_cache, tern.usda_calls from public, anon, authenticated;
grant usage on schema tern to service_role;
grant select, insert, update, delete on tern.food_search_cache, tern.usda_calls to service_role;

-- A function rather than a select, so the search text is never part of a logged URL.
create or replace function tern.read_food_cache(p_key text)
returns table (answer jsonb, fetched_at timestamptz)
language sql
stable
set search_path = ''
as $$
  select c.answer, c.fetched_at from tern.food_search_cache c where c.key = p_key;
$$;

-- Counts one call to USDA, or says no once this hour's limit is used up.
create or replace function tern.claim_usda_call(p_limit integer)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  made integer;
begin
  insert into tern.usda_calls as c (window_start, calls)
  values (date_trunc('hour', now()), 1)
  on conflict (window_start) do update set calls = c.calls + 1 where c.calls < p_limit
  returning c.calls into made;
  return made is not null;
end;
$$;

-- Old rows go after 90 days; the row limit keeps a flood of made-up searches from filling
-- the database.
create or replace function tern.prune_food_cache()
returns void
language sql
set search_path = ''
as $$
  delete from tern.food_search_cache where fetched_at < now() - interval '90 days';
  delete from tern.food_search_cache where key in (
    select key from tern.food_search_cache order by fetched_at desc offset 20000
  );
  delete from tern.usda_calls where window_start < now() - interval '1 day';
$$;

revoke all on function tern.read_food_cache(text) from public, anon, authenticated;
revoke all on function tern.claim_usda_call(integer) from public, anon, authenticated;
revoke all on function tern.prune_food_cache() from public, anon, authenticated;
grant execute on function tern.read_food_cache(text) to service_role;
grant execute on function tern.claim_usda_call(integer) to service_role;

create extension if not exists pg_cron;
select cron.schedule('prune-food-cache', '15 * * * *', 'select tern.prune_food_cache()');
