-- Soak reminders at 21:30 and 22:15 India time (16:00 and 16:45 UTC), calling the app's /api/soak.
create extension if not exists pg_cron;
create or replace function public.call_soak(p_second boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform net.http_get(
    url := 'https://flat-dish-picks.vercel.app/api/soak' || case when p_second then '?second=1' else '' end,
    headers := jsonb_build_object('x-hook-secret', (select v from private.config where k = 'hook_secret')));
end $$;
revoke execute on function public.call_soak from public, anon, authenticated;
select cron.schedule('soak-2130', '0 16 * * *', 'select public.call_soak(false)');
select cron.schedule('soak-2215', '45 16 * * *', 'select public.call_soak(true)');
