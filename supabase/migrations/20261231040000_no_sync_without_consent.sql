-- Withdrawing consent has to stop every phone, not only the one it was done on. Without a consent
-- row the account neither takes nor gives synced data, and erasing its rows notes no deletions,
-- which other phones would copy onto their own logs.

create or replace function tern.note_deletion()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if current_setting('tern.erasing', true) = 'on'
     or not exists (select 1 from auth.users u where u.id = old.user_id)
     or not exists (select 1 from tern.health_consents c where c.user_id = old.user_id) then
    return old;
  end if;
  insert into tern.sync_deletions (user_id, tbl, key)
  values (old.user_id, tg_table_name, tern.row_key(tg_table_name, to_jsonb(old)))
  on conflict (user_id, tbl, key) do update set deleted_at = now();
  return old;
end;
$$;

revoke all on function tern.note_deletion() from public, anon;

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
  -- Locked, so a withdrawal waits for this push and then erases what it wrote.
  perform 1 from tern.health_consents where user_id = me for share;
  if not found then
    raise exception 'Health data consent is needed to sync';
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
  if not exists (select 1 from tern.health_consents where user_id = me) then
    raise exception 'Health data consent is needed to sync';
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
