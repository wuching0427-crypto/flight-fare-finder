-- 在 Supabase SQL Editor 執行（專案 ausdorumngxnyzhjodgw）
create table if not exists public.search_history (
  id bigint generated always as identity primary key,
  from_code text not null check (char_length(from_code) = 3),
  to_code text not null check (char_length(to_code) = 3),
  travel_date date not null,
  pax smallint not null default 1 check (pax between 1 and 9),
  created_at timestamptz not null default now()
);

alter table public.search_history enable row level security;

-- 任何訪客都可以新增搜尋紀錄、讀取紀錄（只有航線與日期，沒有個資）
drop policy if exists "anyone can insert searches" on public.search_history;
create policy "anyone can insert searches" on public.search_history
  for insert to anon, authenticated with check (true);

drop policy if exists "anyone can read searches" on public.search_history;
create policy "anyone can read searches" on public.search_history
  for select to anon, authenticated using (true);

grant select, insert on public.search_history to anon, authenticated;

create index if not exists search_history_created_at_idx
  on public.search_history (created_at desc);

-- 幾筆種子資料，讓「熱門航線」一開始就有內容
insert into public.search_history (from_code, to_code, travel_date, pax) values
  ('TPE','NRT','2027-01-20',2), ('TPE','NRT','2027-02-05',1), ('TPE','NRT','2027-01-28',2),
  ('TPE','KIX','2027-01-22',1), ('TPE','KIX','2027-02-10',3),
  ('TPE','ICN','2027-01-15',2), ('TPE','BKK','2027-02-01',1),
  ('TPE','OKA','2027-03-03',4), ('TPE','HKG','2027-01-09',1);
