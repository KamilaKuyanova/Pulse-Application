-- Day Replay: narrative summary stored per day (jsonb).
alter table public.daily_data
  add column if not exists day_replay jsonb;

comment on column public.daily_data.day_replay is 'Generated Day Replay: 4–6 moments (title, narrative, impact, timestamp).';
