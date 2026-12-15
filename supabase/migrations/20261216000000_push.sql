-- Phone alerts: each phone's push subscription, and a hook that tells the app server about new activity.
-- private.config holds hook_secret (set outside this file, never committed).
create extension if not exists pg_net with schema extensions;

create table public.push_subs (
  endpoint text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  flat_id uuid not null references public.flats(id) on delete cascade,
  sub jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.push_subs enable row level security;
revoke all on public.push_subs from anon, authenticated;
grant select, insert, update, delete on public.push_subs to authenticated;
create policy own_read on public.push_subs for select to authenticated using (user_id = auth.uid());
create policy own_add on public.push_subs for insert to authenticated with check (user_id = auth.uid() and flat_id = public.my_flat());
create policy own_change on public.push_subs for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and flat_id = public.my_flat());
create policy own_remove on public.push_subs for delete to authenticated using (user_id = auth.uid());

create or replace function public.notify_activity() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.kind in ('swap','stock','join') then
    perform net.http_post(
      url := 'https://flat-dish-picks.vercel.app/api/notify',
      body := jsonb_build_object('id', new.id),
      headers := jsonb_build_object('Content-Type','application/json','x-hook-secret',(select v from private.config where k = 'hook_secret')));
  end if;
  return null;
end $$;
revoke execute on function public.notify_activity from public, anon, authenticated;
create trigger notify after insert on public.activity for each row execute function public.notify_activity();
