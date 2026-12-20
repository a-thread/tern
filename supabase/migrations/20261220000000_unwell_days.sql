-- Unwell days: days the user chose to mark as unwell. Like rest days they hold the streak, but they
-- use no rest-day allowance and no freeze, and they earn and lose no waypoint. One row per user
-- per day. Never read by ternary or friends features: nobody else is shown it, and it stays in the
-- user's own account. A week back through three days ahead can be written (a flare can keep someone off the
-- app for days; "keep going" marks a few days ahead), except by a sync or import, and adding
-- needs Tern Plus.

create table tern.unwell_days (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day        date not null,
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);

alter table tern.unwell_days enable row level security;

create policy "read own" on tern.unwell_days for select to authenticated
  using (user_id = (select auth.uid()));
create policy "delete own" on tern.unwell_days for delete to authenticated
  using (user_id = (select auth.uid()));
create policy "add own with plus" on tern.unwell_days for insert to authenticated
  with check (user_id = (select auth.uid()) and (select tern.has_plus()));
create policy "change own with plus" on tern.unwell_days for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()) and (select tern.has_plus()));

grant select, insert, update, delete on tern.unwell_days to authenticated;

-- `UnwellDayWindow` in the app (7 back, 3 ahead), each end given a day of slack for time zones.
create function tern.require_unwell_day_window()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_setting('tern.importing', true) = 'on' then
    return new;
  end if;
  if new.day < (now() at time zone 'utc')::date - 8
     or new.day > (now() at time zone 'utc')::date + 4 then
    raise exception 'That day can not be marked (got %)', new.day;
  end if;
  return new;
end;
$$;

create trigger unwell_days_recent_day
  before insert or update on tern.unwell_days
  for each row execute function tern.require_unwell_day_window();

-- Phone-first sync refuses a push naming a table it doesn't list.
insert into tern.sync_tables (name, key_columns, conflict_columns)
values ('unwell_days', '{day}', '{user_id,day}');

alter table tern.unwell_days add column synced_at timestamptz not null default now();
create index unwell_days_synced_idx on tern.unwell_days (user_id, synced_at);
create trigger unwell_days_synced_at before insert or update on tern.unwell_days
  for each row execute function tern.stamp_synced_at();
create trigger unwell_days_note_deletion after delete on tern.unwell_days
  for each row execute function tern.note_deletion();
create trigger unwell_days_clear_deletion after insert on tern.unwell_days
  for each row execute function tern.clear_deletion();
create trigger unwell_days_count_insert after insert on tern.unwell_days
  referencing new table as changed_rows for each statement execute function tern.note_sync_change();
create trigger unwell_days_count_update after update on tern.unwell_days
  referencing new table as changed_rows for each statement execute function tern.note_sync_change();
create trigger unwell_days_count_delete after delete on tern.unwell_days
  referencing old table as changed_rows for each statement execute function tern.note_sync_change();

-- The import again (20261210010000_sleep.sql), now reading unwellDays too.
create or replace function tern.import_my_data(copy jsonb)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  r jsonb;
  added integer := 0;
  n integer;
begin
  if me is null then
    raise exception 'Not signed in';
  end if;
  -- Every insert below would be refused, and each refusal swallowed as a skipped row, so
  -- the caller would think it had been moved. Fail instead, so nothing is cleared.
  if not tern.has_plus() then
    raise exception 'Tern Plus is needed to add to an account';
  end if;
  perform set_config('tern.importing', 'on', true);

  for r in select * from jsonb_array_elements(coalesce(copy -> 'food', '[]')) loop
    begin
      insert into tern.food_entries (
        id, user_id, logged_on, meal, name, brand, servings, serving_label,
        calories, protein, carbs, fat, fiber, tier, tier_overridden, planned,
        measure, created_at
      ) values (
        (r ->> 'id')::uuid, me, (r ->> 'logged_on')::date, r ->> 'meal', r ->> 'name',
        r ->> 'brand', (r ->> 'servings')::numeric, r ->> 'serving_label',
        (r ->> 'calories')::numeric, (r ->> 'protein')::numeric,
        (r ->> 'carbs')::numeric, (r ->> 'fat')::numeric, (r ->> 'fiber')::numeric,
        (r ->> 'tier')::smallint,
        coalesce((r ->> 'tier_overridden')::boolean, false),
        coalesce((r ->> 'planned')::boolean, false),
        case when jsonb_typeof(r -> 'measure') = 'object' then r -> 'measure' end,
        coalesce((r ->> 'created_at')::timestamptz, now())
      ) on conflict do nothing;
      get diagnostics n = row_count;
      added := added + n;
    exception when others then null;
    end;
  end loop;

  for r in select * from jsonb_array_elements(coalesce(copy -> 'skippedMeals', '[]')) loop
    begin
      insert into tern.skipped_meals (user_id, day, meal)
      values (me, (r ->> 'day')::date, r ->> 'meal')
      on conflict do nothing;
      get diagnostics n = row_count;
      added := added + n;
    exception when others then null;
    end;
  end loop;

  for r in select * from jsonb_array_elements(coalesce(copy -> 'savedMeals', '[]')) loop
    begin
      insert into tern.saved_meals (id, user_id, name, items, servings, created_at, updated_at)
      values (
        (r ->> 'id')::uuid, me, r ->> 'name', r -> 'items',
        least(greatest(round(coalesce((r ->> 'servings')::numeric, 1)), 1), 100)::integer,
        coalesce((r ->> 'created_at')::timestamptz, now()),
        coalesce((r ->> 'updated_at')::timestamptz, now())
      ) on conflict do nothing;
      get diagnostics n = row_count;
      added := added + n;
    exception when others then null;
    end;
  end loop;

  for r in select * from jsonb_array_elements(coalesce(copy -> 'weight', '[]')) loop
    begin
      insert into tern.weight_entries (id, user_id, lb, logged_at)
      values ((r ->> 'id')::uuid, me, (r ->> 'lb')::numeric, (r ->> 'logged_at')::timestamptz)
      on conflict do nothing;
      get diagnostics n = row_count;
      added := added + n;
    exception when others then null;
    end;
  end loop;

  for r in select * from jsonb_array_elements(coalesce(copy -> 'skippedWeighIns', '[]')) loop
    begin
      insert into tern.skipped_weigh_ins (user_id, day)
      values (me, (r ->> 'day')::date)
      on conflict do nothing;
      get diagnostics n = row_count;
      added := added + n;
    exception when others then null;
    end;
  end loop;

  for r in select * from jsonb_array_elements(coalesce(copy -> 'waypoints', '[]')) loop
    begin
      insert into tern.waypoint_events (user_id, source, day, points)
      values (me, r ->> 'source', (r ->> 'day')::date, (r ->> 'points')::integer)
      on conflict do nothing;
      get diagnostics n = row_count;
      added := added + n;
    exception when others then null;
    end;
  end loop;

  for r in select * from jsonb_array_elements(coalesce(copy -> 'restDays', '[]')) loop
    begin
      insert into tern.rest_days (user_id, day)
      values (me, (r ->> 'day')::date)
      on conflict do nothing;
      get diagnostics n = row_count;
      added := added + n;
    exception when others then null;
    end;
  end loop;

  for r in select * from jsonb_array_elements(coalesce(copy -> 'medicationDoses', '[]')) loop
    begin
      insert into tern.medication_doses (user_id, medication_id, day)
      values (me, r ->> 'medication_id', (r ->> 'day')::date)
      on conflict do nothing;
      get diagnostics n = row_count;
      added := added + n;
    exception when others then null;
    end;
  end loop;

  for r in select * from jsonb_array_elements(coalesce(copy -> 'waterEntries', '[]')) loop
    begin
      insert into tern.water_entries (id, user_id, oz, logged_on, logged_at)
      values (
        (r ->> 'id')::uuid, me, (r ->> 'oz')::numeric, (r ->> 'logged_on')::date,
        coalesce((r ->> 'logged_at')::timestamptz, now())
      ) on conflict do nothing;
      get diagnostics n = row_count;
      added := added + n;
    exception when others then null;
    end;
  end loop;

  for r in select * from jsonb_array_elements(coalesce(copy -> 'moodCheckins', '[]')) loop
    begin
      insert into tern.mood_checkins (user_id, day, mood, stress, updated_at)
      values (
        me, (r ->> 'day')::date, (r ->> 'mood')::smallint, (r ->> 'stress')::smallint,
        coalesce((r ->> 'updated_at')::timestamptz, now())
      ) on conflict do nothing;
      get diagnostics n = row_count;
      added := added + n;
    exception when others then null;
    end;
  end loop;

  for r in select * from jsonb_array_elements(coalesce(copy -> 'mealCheckins', '[]')) loop
    begin
      insert into tern.meal_checkins (user_id, day, meal, fullness, feeling, note, updated_at)
      values (
        me, (r ->> 'day')::date, r ->> 'meal', (r ->> 'fullness')::smallint,
        (r ->> 'feeling')::smallint, r ->> 'note',
        coalesce((r ->> 'updated_at')::timestamptz, now())
      ) on conflict do nothing;
      get diagnostics n = row_count;
      added := added + n;
    exception when others then null;
    end;
  end loop;

  for r in select * from jsonb_array_elements(coalesce(copy -> 'movementEntries', '[]')) loop
    begin
      insert into tern.movement_entries (
        id, user_id, day, activity, minutes, effort, distance_m, steps, logged_at
      ) values (
        (r ->> 'id')::uuid, me, (r ->> 'day')::date, r ->> 'activity',
        (r ->> 'minutes')::integer, r ->> 'effort',
        round((r ->> 'distance_m')::numeric)::integer,
        round((r ->> 'steps')::numeric)::integer,
        coalesce((r ->> 'logged_at')::timestamptz, now())
      ) on conflict do nothing;
      get diagnostics n = row_count;
      added := added + n;
    exception when others then null;
    end;
  end loop;

  for r in select * from jsonb_array_elements(coalesce(copy -> 'dayNotes', '[]')) loop
    begin
      insert into tern.day_notes (user_id, day, note, updated_at)
      values (
        me, (r ->> 'day')::date, r ->> 'note',
        coalesce((r ->> 'updated_at')::timestamptz, now())
      ) on conflict do nothing;
      get diagnostics n = row_count;
      added := added + n;
    exception when others then null;
    end;
  end loop;

  for r in select * from jsonb_array_elements(coalesce(copy -> 'barcodeFoods', '[]')) loop
    begin
      insert into tern.barcode_foods (user_id, barcode, item, updated_at)
      values (
        me, r ->> 'barcode', r -> 'item',
        coalesce((r ->> 'updated_at')::timestamptz, now())
      ) on conflict do nothing;
      get diagnostics n = row_count;
      added := added + n;
    exception when others then null;
    end;
  end loop;

  for r in select * from jsonb_array_elements(coalesce(copy -> 'digestionEntries', '[]')) loop
    begin
      insert into tern.digestion_entries (id, user_id, day, rating, logged_at)
      values (
        (r ->> 'id')::uuid, me, (r ->> 'day')::date, (r ->> 'rating')::smallint,
        coalesce((r ->> 'logged_at')::timestamptz, now())
      ) on conflict do nothing;
      get diagnostics n = row_count;
      added := added + n;
    exception when others then null;
    end;
  end loop;

  for r in select * from jsonb_array_elements(coalesce(copy -> 'sleepNights', '[]')) loop
    begin
      insert into tern.sleep_nights (user_id, day, bed_at, wake_at, rating, updated_at)
      values (
        me, (r ->> 'day')::date, (r ->> 'bed_at')::timestamptz,
        (r ->> 'wake_at')::timestamptz, (r ->> 'rating')::smallint,
        coalesce((r ->> 'updated_at')::timestamptz, now())
      ) on conflict do nothing;
      get diagnostics n = row_count;
      added := added + n;
    exception when others then null;
    end;
  end loop;

  for r in select * from jsonb_array_elements(coalesce(copy -> 'unwellDays', '[]')) loop
    begin
      insert into tern.unwell_days (user_id, day)
      values (me, (r ->> 'day')::date)
      on conflict do nothing;
      get diagnostics n = row_count;
      added := added + n;
    exception when others then null;
    end;
  end loop;

  if jsonb_typeof(copy -> 'settings') = 'object' then
    insert into tern.settings (user_id, data) values (me, copy -> 'settings')
    on conflict do nothing;
  end if;

  return added;
end;
$$;

revoke all on function tern.import_my_data(jsonb) from public, anon;
grant execute on function tern.import_my_data(jsonb) to authenticated;
