-- One private financial workspace per authenticated Google account.
create table public.finance_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  revision bigint not null default 1 check (revision > 0),
  updated_at timestamptz not null default now(),
  constraint valid_finance_document check (
    jsonb_typeof(data) = 'object' and data ->> 'version' = '1'
    and jsonb_typeof(data -> 'transactions') = 'array'
    and jsonb_typeof(data -> 'recurring') = 'array'
    and jsonb_typeof(data -> 'goals') = 'array'
    and jsonb_typeof(data -> 'budgets') = 'object'
  )
);

alter table public.finance_accounts enable row level security;
revoke all on public.finance_accounts from anon, authenticated;
grant select on public.finance_accounts to authenticated;

create policy "Read only your own financial workspace"
  on public.finance_accounts for select to authenticated
  using ((select auth.uid()) = user_id);

-- All writes pass through this atomic comparison. No browser can bypass it with
-- a direct UPDATE. Even two devices saving at the same time cannot lose updates.
create or replace function public.save_finance_account(next_data jsonb, expected_revision bigint)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor uuid := auth.uid();
  saved public.finance_accounts%rowtype;
begin
  if actor is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if expected_revision is null or expected_revision < 0 then
    raise exception 'Invalid revision' using errcode = '22023';
  end if;
  if next_data is null
    or jsonb_typeof(next_data) is distinct from 'object'
    or next_data ->> 'version' is distinct from '1'
    or (next_data ->> 'currency') is null
    or next_data ->> 'currency' not in ('PEN', 'COP', 'USD')
    or jsonb_typeof(next_data -> 'transactions') is distinct from 'array'
    or jsonb_typeof(next_data -> 'recurring') is distinct from 'array'
    or jsonb_typeof(next_data -> 'goals') is distinct from 'array'
    or jsonb_typeof(next_data -> 'budgets') is distinct from 'object'
  then
    raise exception 'Invalid financial document' using errcode = '22023';
  end if;
  if octet_length(next_data::text) > 10485760
    or jsonb_array_length(next_data -> 'transactions') > 50000
    or jsonb_array_length(next_data -> 'recurring') > 500
    or jsonb_array_length(next_data -> 'goals') > 500
  then
    raise exception 'Financial document exceeds size limit' using errcode = '22023';
  end if;

  if expected_revision = 0 then
    insert into public.finance_accounts (user_id, data)
      values (actor, next_data)
      on conflict (user_id) do nothing
      returning * into saved;
    if found then
      return jsonb_build_object('data', saved.data, 'revision', saved.revision);
    end if;
  end if;

  select * into saved from public.finance_accounts where user_id = actor for update;
  if not found or saved.revision <> expected_revision then
    raise exception 'The workspace has changed on another device' using errcode = '40001';
  end if;
  update public.finance_accounts
    set data = next_data, revision = revision + 1, updated_at = now()
    where user_id = actor
    returning * into saved;
  return jsonb_build_object('data', saved.data, 'revision', saved.revision);
end;
$$;

revoke all on function public.save_finance_account(jsonb, bigint) from public, anon;
grant execute on function public.save_finance_account(jsonb, bigint) to authenticated;
