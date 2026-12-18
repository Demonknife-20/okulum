-- 0021_english_progress.sql — İngilizce laboratuvarı ilerlemesi (öğrenci, ünite, XP, seri)
create table if not exists english_progress (
  student_id uuid primary key references users(id) on delete cascade,
  grade_level integer check (grade_level is null or grade_level between 1 and 12),
  xp integer not null default 0 check (xp >= 0),
  streak integer not null default 0 check (streak >= 0),
  last_active date,
  completed_lessons integer not null default 0 check (completed_lessons >= 0),
  units jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table english_progress enable row level security;
