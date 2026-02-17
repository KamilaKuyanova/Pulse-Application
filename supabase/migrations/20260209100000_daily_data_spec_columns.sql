-- Add spec columns for daily_data (Next.js flow): sleep_hours, sleep_quality,
-- tasks_completed, activity_minutes, calories_logged, hydration_ml, focus_minutes, energy_score.
-- Existing columns (sleep, focus, movement, hydration, nutrition, tasks, activities) kept for Vite app.

alter table public.daily_data
  add column if not exists sleep_hours float not null default 0,
  add column if not exists sleep_quality smallint check (sleep_quality is null or (sleep_quality >= 1 and sleep_quality <= 5)),
  add column if not exists tasks_completed int not null default 0,
  add column if not exists activity_minutes int not null default 0,
  add column if not exists calories_logged int not null default 0,
  add column if not exists hydration_ml int not null default 0,
  add column if not exists focus_minutes int not null default 0,
  add column if not exists energy_score smallint not null default 0 check (energy_score >= 0 and energy_score <= 100);

comment on column public.daily_data.sleep_hours is 'Hours of sleep (float).';
comment on column public.daily_data.sleep_quality is 'Sleep quality 1-5.';
comment on column public.daily_data.energy_score is 'Computed energy score 0-100 (sleep 40%, activity 20%, nutrition 15%, hydration 15%, focus 10%).';
