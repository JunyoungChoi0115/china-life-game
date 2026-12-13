-- 완료한 인생 기록. 스냅샷은 수정 불가(공개 여부만 변경 가능).
create table public.life_records (
  user_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  life_id      uuid not null,
  era          text not null,
  game_version text not null,
  final_age    int,
  final_stats  jsonb not null,           -- 재산(money)·명성(favor)은 해당 시대의 능력치 안에 있음
  job          text,                     -- 게임에 직업 데이터가 생기기 전까지 null
  ending_id    text not null,
  relations    jsonb not null,
  events       jsonb not null,
  snapshot     jsonb not null check (octet_length(snapshot::text) < 500000),
  completed_at timestamptz not null,
  is_public    boolean not null default false,
  created_at   timestamptz not null default now(),
  primary key (user_id, life_id)          -- 중복 등록 방지
);

alter table public.life_records enable row level security;

revoke all on public.life_records from anon, authenticated;
grant select on public.life_records to anon, authenticated;
grant insert on public.life_records to authenticated;
grant update (is_public) on public.life_records to authenticated;
grant delete on public.life_records to authenticated;

create policy life_read   on public.life_records for select using (is_public or (select auth.uid()) = user_id);
create policy life_insert on public.life_records for insert to authenticated with check ((select auth.uid()) = user_id and is_public = false);
create policy life_update on public.life_records for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy life_delete on public.life_records for delete to authenticated using ((select auth.uid()) = user_id);
