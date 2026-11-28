-- Phone-first sync. An account's log lives on each of its phones and is kept in step here:
-- a phone pushes its changes with sync_push and pulls everything changed since it last
-- looked (synced_at), plus what was deleted (sync_deletions). The newest write to a row wins.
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

-- `changes` is a list of {table, row} (an upsert) or {table, key, deleted: true}. Each is
-- applied on its own, so one bad row doesn't hold back the rest; returns the indexes that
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
  c jsonb;
  i integer := -1;
  t tern.sync_tables;
  r jsonb;
  cols text[];
  col_list text;
  updates text;
  failed jsonb := '[]'::jsonb;
begin
  if me is null then
    raise exception 'Not signed in';
  end if;
  if not tern.has_plus() then
    raise exception 'Tern Plus is needed to sync';
  end if;
  perform set_config('tern.importing', 'on', true);

  for c in select * from jsonb_array_elements(coalesce(changes, '[]')) loop
    i := i + 1;
    begin
      select * into strict t from tern.sync_tables where name = c ->> 'table';
      if coalesce((c ->> 'deleted')::boolean, false) then
        execute format(
          'delete from tern.%I x where x.user_id = $1 and to_jsonb(x) @> $2', t.name)
        using me, coalesce(c -> 'key', '{}'::jsonb);
      else
        r := (c -> 'row') || jsonb_build_object('user_id', me);
        -- Only the columns the phone sent, so the rest keep their defaults (ids, created_at).
        select array_agg(a.attname::text order by a.attnum) into cols
        from pg_attribute a
        where a.attrelid = format('tern.%I', t.name)::regclass
          and a.attnum > 0 and not a.attisdropped
          and a.attname <> 'synced_at'
          and r ? a.attname;
        select string_agg(format('%I', x), ', ') into col_list from unnest(cols) x;
        select string_agg(format('%I = excluded.%I', x, x), ', ') into updates
        from unnest(cols) x
        where x <> all (t.conflict_columns) and x <> 'user_id';
        execute format(
          'insert into tern.%I (%s) select %s from jsonb_populate_record(null::tern.%I, $1) on conflict (%s) do %s',
          t.name, col_list, col_list, t.name,
          (select string_agg(format('%I', x), ', ') from unnest(t.conflict_columns) x),
          case when updates is null then 'nothing' else 'update set ' || updates end)
        using r;
      end if;
    exception when others then
      failed := failed || jsonb_build_object('index', i, 'error', sqlerrm);
    end;
  end loop;

  delete from tern.sync_deletions
  where user_id = me and deleted_at < now() - interval '90 days';
  return failed;
end;
$$;

revoke all on function tern.sync_push(jsonb) from public, anon;
grant execute on function tern.sync_push(jsonb) to authenticated;
revoke all on function tern.row_key(text, jsonb) from public, anon;
grant execute on function tern.row_key(text, jsonb) to authenticated;
