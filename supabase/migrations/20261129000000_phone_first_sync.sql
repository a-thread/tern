-- Phone-first sync. An account's log lives on each of its phones and is kept in step here:
-- a phone pushes its changes with sync_push and pulls everything changed since it last
-- looked with sync_pull (synced_at, plus sync_deletions). The newest write to a row wins.
-- An account's change counter (sync_state) lets a poll with nothing new cost one row read.
-- Older app versions keep reading and writing these tables directly; nothing here changes
-- what they see.

-- Which tables sync, what makes a row unique for one person, and what an upsert matches on.
create table tern.sync_tables (
  name              text primary key,
  key_columns       text[] not null,
  conflict_columns  text[] not null
);

insert into tern.sync_tables (name, key_columns, conflict_columns) values
  ('settings',          '{}',                    '{user_id}'),
  ('food_entries',      '{id}',                  '{id}'),
  ('weight_entries',    '{id}',                  '{id}'),
  ('waypoint_events',   '{source,day}',          '{user_id,source,day}'),
  ('rest_days',         '{day}',                 '{user_id,day}'),
  ('saved_meals',       '{id}',                  '{id}'),
  ('medication_doses',  '{medication_id,day}',   '{user_id,medication_id,day}'),
  ('water_entries',     '{id}',                  '{id}'),
  ('mood_checkins',     '{day}',                 '{user_id,day}'),
  ('meal_checkins',     '{day,meal}',            '{user_id,day,meal}'),
  ('skipped_meals',     '{day,meal}',            '{user_id,day,meal}'),
  ('skipped_weigh_ins', '{day}',                 '{user_id,day}'),
  ('movement_entries',  '{id}',                  '{id}'),
  ('day_notes',         '{day}',                 '{user_id,day}'),
  ('barcode_foods',     '{barcode}',             '{user_id,barcode}');

alter table tern.sync_tables enable row level security;
create policy "read all" on tern.sync_tables for select to authenticated using (true);
grant select on tern.sync_tables to authenticated;

-- A deleted row's key, so the account's other phones delete it too. Kept 90 days; a phone
-- that hasn't synced for longer reads everything again (src/shared/backend/sync/syncEngine.ts).
-- No foreign key: rows are noted while an account is being erased, which skips them instead.
create table tern.sync_deletions (
  user_id     uuid not null,
  tbl         text not null,
  key         jsonb not null,
  deleted_at  timestamptz not null default now(),
  primary key (user_id, tbl, key)
);
create index sync_deletions_user_time_idx on tern.sync_deletions (user_id, deleted_at);

alter table tern.sync_deletions enable row level security;
create policy "read own" on tern.sync_deletions for select to authenticated
  using (user_id = (select auth.uid()));
grant select on tern.sync_deletions to authenticated;

/** A row's key as sync_tables names it: {"day": "2026-11-28"}, or {} for settings. */
create function tern.row_key(tbl text, r jsonb)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce(jsonb_object_agg(k, r -> k), '{}'::jsonb)
  from tern.sync_tables s, unnest(s.key_columns) k
  where s.name = tbl;
$$;

-- clock_timestamp, not now(): rows written later in one transaction sort after earlier ones.
create function tern.stamp_synced_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.synced_at := clock_timestamp();
  return new;
end;
$$;

-- Definer, since nobody writes sync_deletions directly.
create function tern.note_deletion()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if current_setting('tern.erasing', true) = 'on' then
    return old;
  end if;
  insert into tern.sync_deletions (user_id, tbl, key)
  values (old.user_id, tg_table_name, tern.row_key(tg_table_name, to_jsonb(old)))
  on conflict (user_id, tbl, key) do update set deleted_at = now();
  return old;
end;
$$;

-- A row written again after being deleted is live, so its deletion is forgotten.
create function tern.clear_deletion()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from tern.sync_deletions
  where user_id = new.user_id
    and tbl = tg_table_name
    and key = tern.row_key(tg_table_name, to_jsonb(new));
  return new;
end;
$$;

-- How many times an account's synced data has changed, bumped once per statement. A phone
-- that saw this number has seen everything, so sync_pull answers it without reading tables.
create table tern.sync_state (
  user_id  uuid primary key references auth.users (id) on delete cascade,
  version  bigint not null default 0
);

alter table tern.sync_state enable row level security;
create policy "read own" on tern.sync_state for select to authenticated
  using (user_id = (select auth.uid()));
grant select on tern.sync_state to authenticated;

-- Statement level, so a batch of 200 rows bumps the counter once. A row lock on the counter
-- orders the bumps the way they commit, so a phone can't see a number before its rows.
create function tern.note_sync_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if current_setting('tern.erasing', true) = 'on' then
    return null;
  end if;
  insert into tern.sync_state (user_id, version)
  select distinct user_id, 1 from changed_rows
  on conflict (user_id) do update set version = tern.sync_state.version + 1;
  return null;
end;
$$;

do $$
declare
  t text;
begin
  for t in select name from tern.sync_tables loop
    execute format(
      'alter table tern.%I add column synced_at timestamptz not null default now()', t);
    execute format('create index %I on tern.%I (user_id, synced_at)', t || '_synced_idx', t);
    execute format(
      'create trigger %I before insert or update on tern.%I for each row execute function tern.stamp_synced_at()',
      t || '_synced_at', t);
    execute format(
      'create trigger %I after delete on tern.%I for each row execute function tern.note_deletion()',
      t || '_note_deletion', t);
    execute format(
      'create trigger %I after insert on tern.%I for each row execute function tern.clear_deletion()',
      t || '_clear_deletion', t);
    -- Transition tables allow one event per trigger, so three.
    execute format(
      'create trigger %I after insert on tern.%I referencing new table as changed_rows for each statement execute function tern.note_sync_change()',
      t || '_count_insert', t);
    execute format(
      'create trigger %I after update on tern.%I referencing new table as changed_rows for each statement execute function tern.note_sync_change()',
      t || '_count_update', t);
    execute format(
      'create trigger %I after delete on tern.%I referencing old table as changed_rows for each statement execute function tern.note_sync_change()',
      t || '_count_delete', t);
  end loop;
end;
$$;

-- Erasing an account deletes every row by cascade; none of them need noting.
create or replace function tern.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  perform set_config('tern.erasing', 'on', true);
  delete from tern.sync_deletions where user_id = auth.uid();
  delete from auth.users where id = auth.uid();
end;
$$;

-- The columns of `tbl` present in `r`; synced_at is the server's.
create function tern.sync_columns(tbl text, r jsonb)
returns text[]
language sql
stable
set search_path = ''
as $$
  select array_agg(a.attname::text order by a.attnum)
  from pg_attribute a
  where a.attrelid = format('tern.%I', tbl)::regclass
    and a.attnum > 0 and not a.attisdropped
    and a.attname <> 'synced_at'
    and r ? a.attname;
$$;

-- Upserts `rows` (one or many, all with the same columns) into one synced table, sending
-- only the columns the phone sent, so the rest keep their defaults (ids, created_at).
create function tern.sync_upsert(t tern.sync_tables, rows jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  cols text[] := tern.sync_columns(t.name, rows -> 0);
  col_list text;
  updates text;
begin
  select string_agg(format('%I', x), ', ') into col_list from unnest(cols) x;
  select string_agg(format('%I = excluded.%I', x, x), ', ') into updates
  from unnest(cols) x
  where x <> all (t.conflict_columns) and x <> 'user_id';
  execute format(
    'insert into tern.%I (%s) select %s from jsonb_populate_recordset(null::tern.%I, $1) on conflict (%s) do %s',
    t.name, col_list, col_list, t.name,
    (select string_agg(format('%I', x), ', ') from unnest(t.conflict_columns) x),
    case when updates is null then 'nothing' else 'update set ' || updates end)
  using rows;
end;
$$;

-- `changes` is a list of {table, row} (an upsert) or {table, key, deleted: true}. Each table's
-- upserts go in as one statement, and its deletions as another; if one fails, its changes
-- are tried one by one, so a bad row doesn't hold back the rest. Returns the indexes that
-- failed, with why. Invoker, so row level security and the Plus check apply as usual. Past
-- days are accepted, as import_my_data accepts them, since a phone may sync days later.
create or replace function tern.sync_push(changes jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  g record;
  t tern.sync_tables;
  item record;
  failed jsonb := '[]'::jsonb;
begin
  if me is null then
    raise exception 'Not signed in';
  end if;
  if not tern.has_plus() then
    raise exception 'Tern Plus is needed to sync';
  end if;
  perform set_config('tern.importing', 'on', true);

  for g in
    select c ->> 'table' as tbl,
           coalesce((c ->> 'deleted')::boolean, false) as deleted,
           jsonb_agg(c order by n) as items,
           jsonb_agg(n - 1 order by n) as indexes,
           count(distinct (
             select string_agg(k, ',' order by k)
             from jsonb_object_keys(coalesce(c -> 'row', '{}'::jsonb)) k
           )) as shapes
    from jsonb_array_elements(coalesce(changes, '[]'::jsonb)) with ordinality as e(c, n)
    group by 1, 2
  loop
    begin
      select * into strict t from tern.sync_tables where name = g.tbl;
      if g.shapes > 1 then
        raise exception 'rows with different columns';
      end if;
      if g.deleted then
        execute format(
          'delete from tern.%I x using jsonb_array_elements($2) k
           where x.user_id = $1 and to_jsonb(x) @> coalesce(k.value -> ''key'', ''{}''::jsonb)',
          t.name)
        using me, g.items;
      else
        perform tern.sync_upsert(
          t,
          (select jsonb_agg((i -> 'row') || jsonb_build_object('user_id', me))
           from jsonb_array_elements(g.items) i));
      end if;
    exception when others then
      -- One at a time, so only the rows at fault are refused.
      for item in
        select i.value as c, (g.indexes ->> (i.ordinality::int - 1))::int as index
        from jsonb_array_elements(g.items) with ordinality i
      loop
        begin
          select * into strict t from tern.sync_tables where name = item.c ->> 'table';
          if g.deleted then
            execute format(
              'delete from tern.%I x where x.user_id = $1 and to_jsonb(x) @> $2', t.name)
            using me, coalesce(item.c -> 'key', '{}'::jsonb);
          else
            perform tern.sync_upsert(
              t, jsonb_build_array((item.c -> 'row') || jsonb_build_object('user_id', me)));
          end if;
        exception when others then
          failed := failed || jsonb_build_object('index', item.index, 'error', sqlerrm);
        end;
      end loop;
    end;
  end loop;

  delete from tern.sync_deletions
  where user_id = me and deleted_at < now() - interval '90 days';
  return failed;
end;
$$;

-- Everything changed since a phone last looked, in one request. `since.version` is the change
-- counter it last saw: when nothing has changed since, the answer is that alone. Otherwise
-- `since` holds a time per table and one for `deletions` (missing or null for everything),
-- and each list holds at most `page_size` rows, oldest first; a full one means ask again
-- from its newest row.
create or replace function tern.sync_pull(since jsonb, page_size integer default 1000)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  current_version bigint;
  t text;
  cutoff timestamptz;
  found jsonb;
  tables jsonb := '{}'::jsonb;
  deletions jsonb;
begin
  if me is null then
    raise exception 'Not signed in';
  end if;
  select coalesce(max(version), 0) into current_version
  from tern.sync_state where user_id = me;
  if (since ->> 'version')::bigint = current_version then
    return jsonb_build_object('version', current_version, 'unchanged', true);
  end if;

  for t in select name from tern.sync_tables loop
    cutoff := (since ->> t)::timestamptz;
    execute format(
      'select coalesce(jsonb_agg(to_jsonb(x) - ''user_id'' order by x.synced_at), ''[]''::jsonb)
       from (select * from tern.%I where user_id = $1 and ($2::timestamptz is null or synced_at >= $2)
             order by synced_at limit $3) x', t)
    into found
    using me, cutoff, page_size;
    tables := tables || jsonb_build_object(t, found);
  end loop;

  cutoff := (since ->> 'deletions')::timestamptz;
  select coalesce(
    jsonb_agg(jsonb_build_object('tbl', d.tbl, 'key', d.key, 'deleted_at', d.deleted_at)
              order by d.deleted_at),
    '[]'::jsonb)
  into deletions
  from (
    select * from tern.sync_deletions
    where user_id = me and (cutoff is null or deleted_at >= cutoff)
    order by deleted_at
    limit page_size
  ) d;

  return jsonb_build_object(
    'version', current_version,
    'tables', tables,
    'deletions', deletions,
    'page_size', page_size);
end;
$$;

revoke all on function tern.sync_pull(jsonb, integer) from public, anon;
grant execute on function tern.sync_pull(jsonb, integer) to authenticated;
revoke all on function tern.sync_push(jsonb) from public, anon;
grant execute on function tern.sync_push(jsonb) to authenticated;
revoke all on function tern.sync_upsert(tern.sync_tables, jsonb) from public, anon;
grant execute on function tern.sync_upsert(tern.sync_tables, jsonb) to authenticated;
revoke all on function tern.sync_columns(text, jsonb) from public, anon;
grant execute on function tern.sync_columns(text, jsonb) to authenticated;
revoke all on function tern.row_key(text, jsonb) from public, anon;
grant execute on function tern.row_key(text, jsonb) to authenticated;
