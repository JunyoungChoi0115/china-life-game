-- 이미 만든 프로젝트에 한 번 실행: 로그인한 사람이 자기 인생 기록만 지울 수 있게 한다.
grant delete on public.life_records to authenticated;
create policy life_delete on public.life_records for delete to authenticated using ((select auth.uid()) = user_id);
