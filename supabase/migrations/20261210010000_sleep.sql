-- Sleep: nights someone logs or rates by hand, one per day the night ended. Nights read from
-- Apple Health or Health Connect stay on the phone and are never stored here; a row holding only
-- a rating rates one of those. Like the rest of the log, only today or yesterday can be written
-- except by an import, and adding and changing need Tern Plus.

create table tern.sleep_nights (
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day         date not null,
  bed_at      timestamptz,
  wake_at     timestamptz,
  rating      smallint check (rating between 1 and 5),
  updated_at  timestamptz not null default now(),
  primary key (user_id, day),
  -- Both times or neither, in order, and no night over 16 hours (SleepLimits in the app).
  check ((bed_at is null) = (wake_at is null)),
  check (bed_at is null or (wake_at > bed_at and wake_at - bed_at <= interval '16 hours')),
  check (rating is not null or bed_at is not null)
);

alter table tern.sleep_nights enable row level security;

create policy "read own" on tern.sleep_nights for select to authenticated
  using (user_id = (select auth.uid()));
create policy "delete own" on tern.sleep_nights for delete to authenticated
  using (user_id = (select auth.uid()));
create policy "add own with plus" on tern.sleep_nights for insert to authenticated
  with check (user_id = (select auth.uid()) and (select tern.has_plus()));
create policy "change own with plus" on tern.sleep_nights for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()) and (select tern.has_plus()));

grant select, insert, update, delete on tern.sleep_nights to authenticated;

create trigger sleep_nights_recent_day
  before insert or update on tern.sleep_nights
  for each row execute function tern.require_today_or_yesterday();

-- Phone-first sync (20261129000000_phone_first_sync.sql) refuses a push naming a table it
-- doesn't list, so a new table joins sync_tables and gets the same column and triggers.
insert into tern.sync_tables (name, key_columns, conflict_columns)
values ('sleep_nights', '{day}', '{user_id,day}');

alter table tern.sleep_nights add column synced_at timestamptz not null default now();
create index sleep_nights_synced_idx on tern.sleep_nights (user_id, synced_at);
create trigger sleep_nights_synced_at before insert or update on tern.sleep_nights
  for each row execute function tern.stamp_synced_at();
create trigger sleep_nights_note_deletion after delete on tern.sleep_nights
  for each row execute function tern.note_deletion();
create trigger sleep_nights_clear_deletion after insert on tern.sleep_nights
  for each row execute function tern.clear_deletion();
create trigger sleep_nights_count_insert after insert on tern.sleep_nights
  referencing new table as changed_rows for each statement execute function tern.note_sync_change();
create trigger sleep_nights_count_update after update on tern.sleep_nights
  referencing new table as changed_rows for each statement execute function tern.note_sync_change();
create trigger sleep_nights_count_delete after delete on tern.sleep_nights
  referencing old table as changed_rows for each statement execute function tern.note_sync_change();

-- The import again (20261208020000_planned_food.sql), now reading `sleepNights` too.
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

  if jsonb_typeof(copy -> 'settings') = 'object' then
    insert into tern.settings (user_id, data) values (me, copy -> 'settings')
    on conflict do nothing;
  end if;

  return added;
end;
$$;

revoke all on function tern.import_my_data(jsonb) from public, anon;
grant execute on function tern.import_my_data(jsonb) to authenticated;
