-- Keep privileged implementation outside the Data API's public schema.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

alter function public.save_finance_account(jsonb, bigint) set schema private;
revoke all on function private.save_finance_account(jsonb, bigint) from public, anon;
grant execute on function private.save_finance_account(jsonb, bigint) to authenticated;

-- Public RPC is an invoker wrapper. Identity and revision checks stay in the
-- private function; browser roles still have no direct table write privilege.
create function public.save_finance_account(next_data jsonb, expected_revision bigint)
returns jsonb
language sql
security invoker
set search_path = ''
as $$
  select private.save_finance_account(next_data, expected_revision);
$$;
revoke all on function public.save_finance_account(jsonb, bigint) from public, anon;
grant execute on function public.save_finance_account(jsonb, bigint) to authenticated;
