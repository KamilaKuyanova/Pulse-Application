-- Daily data: one row per user per day (sleep, focus, movement, hydration, nutrition, tasks, activities)
create table if not exists public.daily_data (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  sleep smallint not null default 50 check (sleep >= 0 and sleep <= 100),
  focus smallint not null default 50 check (focus >= 0 and focus <= 100),
  movement smallint not null default 50 check (movement >= 0 and movement <= 100),
  hydration smallint not null default 50 check (hydration >= 0 and hydration <= 100),
  nutrition smallint not null default 50 check (nutrition >= 0 and nutrition <= 100),
  mood smallint check (mood is null or (mood >= 0 and mood <= 100)),
  note text,
  tasks jsonb not null default '[]'::jsonb,
  activities jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, date)
);

-- RLS
alter table public.daily_data enable row level security;

create policy "Users can read own daily_data"
  on public.daily_data for select
  using (auth.uid() = user_id);

create policy "Users can insert own daily_data"
  on public.daily_data for insert
  with check (auth.uid() = user_id);

create policy "Users can update own daily_data"
  on public.daily_data for update
  using (auth.uid() = user_id);

create policy "Users can delete own daily_data"
  on public.daily_data for delete
  using (auth.uid() = user_id);

-- updated_at trigger
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger daily_data_updated_at
  before update on public.daily_data
  for each row execute function public.set_updated_at();
