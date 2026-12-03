-- Each report is emailed as it comes in, through the `report-email` Edge Function, so it's
-- seen promptly rather than only when someone reads tern.ternary_reports.
-- Needs two Vault secrets (see supabase/README.md, "Reports"): until both are set, reports
-- are saved as before and nothing is sent.

create extension if not exists pg_net with schema extensions;

create or replace function tern.email_report()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  url text;
  secret text;
  details jsonb;
begin
  select decrypted_secret into url from vault.decrypted_secrets where name = 'tern_report_email_url';
  select decrypted_secret into secret from vault.decrypted_secrets where name = 'tern_report_email_secret';
  if url is null or secret is null then return new; end if;

  -- What was reported, as it is now: a recipe can be edited or removed after a report.
  if new.kind = 'dish' then
    select jsonb_build_object('name', x.name, 'foods', to_jsonb(x.foods), 'stop', x.stop,
                              'sharedBy', xm.display_name, 'sharedById', x.from_user)
    into details
    from tern.ternary_dishes x
    left join tern.ternary_members xm on xm.ternary_id = x.ternary_id and xm.user_id = x.from_user
    where x.id::text = new.target;
  elsif new.kind = 'member' then
    select jsonb_build_object('name', m.display_name, 'userId', m.user_id)
    into details
    from tern.ternary_members m
    where m.user_id::text = new.target and m.ternary_id = new.ternary_id;
  end if;

  perform net.http_post(
    url := url,
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || secret),
    body := jsonb_build_object(
      'id', new.id,
      'kind', new.kind,
      'target', new.target,
      'at', new.created_at,
      'reporterId', new.reporter,
      'reporter', (select display_name from tern.ternary_members
                   where user_id = new.reporter and ternary_id = new.ternary_id),
      'ternary', (select name from tern.ternaries where id = new.ternary_id),
      'details', details
    )
  );
  return new;
exception when others then
  -- The report itself is what matters: it's kept even if the email can't be sent.
  raise warning 'Could not email report %: %', new.id, sqlerrm;
  return new;
end;
$$;
revoke all on function tern.email_report() from public, anon, authenticated;

drop trigger if exists email_report on tern.ternary_reports;
create trigger email_report
after insert on tern.ternary_reports
for each row execute function tern.email_report();
