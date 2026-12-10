-- Student records are accessed exclusively through the authenticated server route.
create table public.student_profile_progress (
  student_id text primary key check (student_id = 'sofia'),
  state jsonb not null check (jsonb_typeof(state) = 'object'),
  revision bigint not null default 1 check (revision > 0)
);
alter table public.student_profile_progress enable row level security;
revoke all on table public.student_profile_progress from public, anon, authenticated;
grant select, insert, update on table public.student_profile_progress to service_role;
