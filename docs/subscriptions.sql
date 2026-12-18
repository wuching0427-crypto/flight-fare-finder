-- Route subscriptions (temporary home while AWS/DynamoDB is unavailable).
-- Each signed-in user can only see, add and remove their own rows (RLS).
create table if not exists public.subscriptions (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  route_id text not null,
  origin text not null,
  destination text not null,
  target_price integer not null check (target_price > 0),
  currency text not null default 'TWD',
  created_at timestamptz not null default now(),
  unique (user_id, route_id)
);

alter table public.subscriptions enable row level security;

drop policy if exists "own subscriptions: select" on public.subscriptions;
drop policy if exists "own subscriptions: insert" on public.subscriptions;
drop policy if exists "own subscriptions: update" on public.subscriptions;
drop policy if exists "own subscriptions: delete" on public.subscriptions;

create policy "own subscriptions: select" on public.subscriptions
  for select to authenticated using (user_id = auth.uid());
create policy "own subscriptions: insert" on public.subscriptions
  for insert to authenticated with check (user_id = auth.uid());
create policy "own subscriptions: update" on public.subscriptions
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own subscriptions: delete" on public.subscriptions
  for delete to authenticated using (user_id = auth.uid());

grant select, insert, update, delete on public.subscriptions to authenticated;

