-- 계정 연결 이용 분석(선택 동의). 추가만 하는 마이그레이션: life_records · game_analytics 는 건드리지 않는다.
begin;

create table public.player_profiles (
  user_id           uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  analytics_consent boolean not null default false,
  updated_at        timestamptz not null default now()
);

create table public.player_sessions (
  session_id       uuid primary key,
  user_id          uuid not null default auth.uid() references auth.users(id) on delete cascade,
  started_at       timestamptz not null default now(),
  last_seen_at     timestamptz not null default now(),
  ended_at         timestamptz,
  duration_seconds int not null default 0 check (duration_seconds >= 0),
  unique (session_id, user_id)
);

create table public.player_events (
  id           bigint generated always as identity primary key,
  session_id   uuid not null,
  user_id      uuid not null default auth.uid(),
  era          text not null check (char_length(era) <= 50),
  event_type   text not null check (event_type in ('choice','ending')),
  target_id    text not null check (char_length(target_id) <= 200),
  choice_index int check (choice_index >= 0),
  created_at   timestamptz not null default now(),
  check ((event_type = 'choice') = (choice_index is not null)),
  foreign key (session_id, user_id) references public.player_sessions (session_id, user_id) on delete cascade
);

create index player_sessions_user_idx on public.player_sessions (user_id);
create index player_events_session_idx on public.player_events (session_id, user_id);

alter table public.player_profiles enable row level security;
alter table public.player_sessions enable row level security;
alter table public.player_events   enable row level security;

revoke all on public.player_profiles, public.player_sessions, public.player_events from anon, authenticated;
grant select, insert, update on public.player_profiles to authenticated;
grant select, insert on public.player_sessions to authenticated;
grant update (last_seen_at, ended_at, duration_seconds) on public.player_sessions to authenticated;
grant select, insert on public.player_events to authenticated;

create policy profile_read   on public.player_profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy profile_insert on public.player_profiles for insert to authenticated with check ((select auth.uid()) = user_id);
create policy profile_update on public.player_profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy session_read on public.player_sessions for select to authenticated using ((select auth.uid()) = user_id);
create policy session_insert on public.player_sessions for insert to authenticated with check (
  (select auth.uid()) = user_id and exists (select 1 from public.player_profiles p where p.user_id = (select auth.uid()) and p.analytics_consent));
create policy session_update on public.player_sessions for update to authenticated using ((select auth.uid()) = user_id) with check (
  (select auth.uid()) = user_id and exists (select 1 from public.player_profiles p where p.user_id = (select auth.uid()) and p.analytics_consent));

create policy event_read on public.player_events for select to authenticated using ((select auth.uid()) = user_id);
create policy event_insert on public.player_events for insert to authenticated with check (
  (select auth.uid()) = user_id and exists (select 1 from public.player_profiles p where p.user_id = (select auth.uid()) and p.analytics_consent));

commit;
