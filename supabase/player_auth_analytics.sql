-- 계정 연결 이용 분석(선택 동의). 새 프로젝트용 정의이며 life_records · game_analytics 는 건드리지 않는다.
-- 운영 DB(2026-12-08 확인)에는 이미 이 테이블들이 있으므로 다시 실행하지 않는다.
begin;

create table public.player_profiles (
  user_id            uuid not null primary key references auth.users(id) on delete cascade,
  analytics_consent  boolean not null default false,
  consent_updated_at timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create table public.player_sessions (
  session_id       uuid not null primary key,
  user_id          uuid not null references auth.users(id) on delete cascade,
  era              text,
  started_at       timestamptz not null default now(),
  last_seen_at     timestamptz not null default now(),
  ended_at         timestamptz,
  duration_seconds integer not null default 0 check (duration_seconds >= 0)
);

create table public.player_events (
  event_id     uuid not null default gen_random_uuid() primary key,
  session_id   uuid not null references public.player_sessions(session_id) on delete cascade,
  user_id      uuid not null references auth.users(id) on delete cascade,
  era          text not null,
  event_type   text not null check (event_type in ('choice','ending')),
  target_id    text not null check (char_length(target_id) >= 1 and char_length(target_id) <= 160),
  choice_index smallint check (choice_index is null or (choice_index >= 0 and choice_index <= 20)),
  created_at   timestamptz not null default now()
);

alter table public.player_profiles enable row level security;
alter table public.player_sessions enable row level security;
alter table public.player_events   enable row level security;

revoke all on public.player_profiles, public.player_sessions, public.player_events from anon, authenticated;
grant select, insert, update on public.player_profiles, public.player_sessions to authenticated;
grant select, insert on public.player_events to authenticated;

create policy player_profiles_select_own on public.player_profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy player_profiles_insert_own on public.player_profiles for insert to authenticated with check ((select auth.uid()) = user_id);
create policy player_profiles_update_own on public.player_profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy player_sessions_select_own on public.player_sessions for select to authenticated using ((select auth.uid()) = user_id);
create policy player_sessions_insert_with_consent on public.player_sessions for insert to authenticated with check (
  (select auth.uid()) = user_id
  and exists (select 1 from public.player_profiles p where p.user_id = (select auth.uid()) and p.analytics_consent = true));
create policy player_sessions_update_own_with_consent on public.player_sessions for update to authenticated using (
  (select auth.uid()) = user_id
  and exists (select 1 from public.player_profiles p where p.user_id = (select auth.uid()) and p.analytics_consent = true))
with check (
  (select auth.uid()) = user_id
  and exists (select 1 from public.player_profiles p where p.user_id = (select auth.uid()) and p.analytics_consent = true));

create policy player_events_select_own on public.player_events for select to authenticated using ((select auth.uid()) = user_id);
create policy player_events_insert_with_consent on public.player_events for insert to authenticated with check (
  (select auth.uid()) = user_id
  and exists (select 1 from public.player_profiles p where p.user_id = (select auth.uid()) and p.analytics_consent = true)
  and exists (select 1 from public.player_sessions s where s.session_id = player_events.session_id and s.user_id = (select auth.uid())));

commit;
