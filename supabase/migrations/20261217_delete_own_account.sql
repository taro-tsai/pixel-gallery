begin;

create schema if not exists gallery_private;
revoke all on schema gallery_private from public, anon, authenticated;
grant usage on schema gallery_private to authenticated;

create or replace function gallery_private.delete_own_account(expected_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := auth.uid();
begin
  if caller_id is null or caller_id is distinct from expected_user_id then
    raise exception 'Account does not match the signed-in user' using errcode = '42501';
  end if;

  -- Existing foreign keys cascade to the profile, artwork, and wall items.
  delete from auth.users where id = caller_id;
end;
$$;

revoke execute on function gallery_private.delete_own_account(uuid) from public, anon, authenticated;
grant execute on function gallery_private.delete_own_account(uuid) to authenticated;

create or replace function public.delete_own_account(expected_user_id uuid)
returns void
language sql
security invoker
set search_path = ''
as $$
  select gallery_private.delete_own_account(expected_user_id);
$$;

revoke execute on function public.delete_own_account(uuid) from public, anon, authenticated;
grant execute on function public.delete_own_account(uuid) to authenticated;

notify pgrst, 'reload schema';

commit;
