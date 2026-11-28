-- Run as the database owner. All fixtures are temporary and rolled back.
begin;
select set_config('michi_test.user_a', gen_random_uuid()::text, true);
select set_config('michi_test.user_b', gen_random_uuid()::text, true);
insert into auth.users (id, aud, role) values
  (current_setting('michi_test.user_a')::uuid, 'authenticated', 'authenticated'),
  (current_setting('michi_test.user_b')::uuid, 'authenticated', 'authenticated');

set local role authenticated;
select set_config('request.jwt.claim.sub', current_setting('michi_test.user_a'), true);
select public.save_finance_account(
  '{"version":1,"currency":"PEN","transactions":[],"recurring":[],"goals":[],"budgets":{"hogar":100}}', 0);
do $$
begin
  if (select count(*) from public.finance_accounts) <> 1 then
    raise exception 'Own account is not visible';
  end if;
  begin
    perform public.save_finance_account(
      '{"version":1,"currency":"PEN","transactions":[],"recurring":[],"goals":[],"budgets":{}}', 0);
    raise exception 'Stale revision accepted';
  exception when serialization_failure then null;
  end;
  begin
    update public.finance_accounts set revision = 99;
    raise exception 'Direct update bypass accepted';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.save_finance_account('{}', 1);
    raise exception 'Invalid document accepted';
  exception when invalid_parameter_value then null;
  end;
end $$;

select set_config('request.jwt.claim.sub', current_setting('michi_test.user_b'), true);
do $$
begin
  if (select count(*) from public.finance_accounts) <> 0 then
    raise exception 'Another account is visible';
  end if;
end $$;
select public.save_finance_account(
  '{"version":1,"currency":"PEN","transactions":[],"recurring":[],"goals":[],"budgets":{"comida":200}}', 0);
do $$
begin
  if exists(select 1 from public.finance_accounts where user_id <> auth.uid()) then
    raise exception 'Cross-account read accepted';
  end if;
end $$;

set local role anon;
select set_config('request.jwt.claim.sub', '', true);
do $$
begin
  begin
    perform * from public.finance_accounts;
    raise exception 'Anonymous read accepted';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.save_finance_account('{}', 0);
    raise exception 'Anonymous write accepted';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
rollback;
select 'PASS: account isolation, anonymous denial, write guard, revision conflicts and validation. Temporary data rolled back.' as result;
