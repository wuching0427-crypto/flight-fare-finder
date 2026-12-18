-- Pro membership paid through ECPay 定期定額 (recurring credit card).
-- Users can only READ their own row. Rows are written only by
-- record_ecpay_payment(), which the server calls after verifying ECPay's CheckMacValue.
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.memberships (
  user_id uuid primary key references auth.users (id) on delete cascade,
  plan text not null default 'pro',
  status text not null,                     -- active | failed
  merchant_trade_no text not null,
  ecpay_trade_no text,
  amount integer not null,
  success_times integer not null default 0,
  last_paid_at timestamptz,
  last_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.memberships enable row level security;
drop policy if exists "own membership: select" on public.memberships;
create policy "own membership: select" on public.memberships
  for select to authenticated using (user_id = auth.uid());
grant select on public.memberships to authenticated;

-- Called by the Vercel callback with a shared secret; only its SHA-256 is stored here.
create or replace function public.record_ecpay_payment(
  p_secret text,
  p_user uuid,
  p_merchant_trade_no text,
  p_ecpay_trade_no text,
  p_amount integer,
  p_success boolean,
  p_message text,
  p_success_times integer default null
) returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if encode(extensions.digest(p_secret, 'sha256'), 'hex') <> 'd1fb25b042e1368d23ee1bdc098a21840c77f97dc26ae267e7b68fb1c0b40fb7' then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  insert into public.memberships as m
    (user_id, status, merchant_trade_no, ecpay_trade_no, amount, success_times, last_paid_at, last_message)
  values
    (p_user,
     case when p_success then 'active' else 'failed' end,
     p_merchant_trade_no, p_ecpay_trade_no, p_amount,
     case when p_success then coalesce(p_success_times, 1) else 0 end,
     case when p_success then now() end,
     p_message)
  on conflict (user_id) do update set
    status = case
      when p_success then 'active'
      when m.status = 'active' then 'active'  -- a failed retry never downgrades a paying member
      else 'failed' end,
    merchant_trade_no = case when p_success then excluded.merchant_trade_no else m.merchant_trade_no end,
    ecpay_trade_no = coalesce(excluded.ecpay_trade_no, m.ecpay_trade_no),
    amount = excluded.amount,
    success_times = case when p_success
      then greatest(coalesce(p_success_times, m.success_times + 1), m.success_times)
      else m.success_times end,
    last_paid_at = case when p_success then now() else m.last_paid_at end,
    last_message = excluded.last_message,
    updated_at = now();
end;
$$;

revoke all on function public.record_ecpay_payment(text, uuid, text, text, integer, boolean, text, integer) from public;
grant execute on function public.record_ecpay_payment(text, uuid, text, text, integer, boolean, text, integer) to anon, authenticated;
