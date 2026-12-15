-- Meal ratings: one 👍/👎 per flatmate per meal, optional note. Feeds the monthly cook report and swap picks.
create table public.ratings (
  flat_id uuid not null references public.flats(id) on delete cascade,
  for_date date not null,
  slot text not null check (slot in ('L','D')),
  user_id uuid not null default auth.uid(),
  dish text not null check (dish ~ '^[a-z0-9-]{1,40}$'),
  vote smallint not null check (vote in (-1, 1)),
  note text check (char_length(note) <= 200),
  by_name text,
  at timestamptz not null default now(),
  primary key (flat_id, for_date, slot, user_id)
);
alter table public.ratings enable row level security;
revoke all on public.ratings from anon, authenticated;
grant select, insert, update, delete on public.ratings to authenticated;
create policy r on public.ratings for select to authenticated using (flat_id = public.my_flat());
-- Only your own vote, only for meals from the last 3 days (India time), never ahead.
create policy i on public.ratings for insert to authenticated with check (
  flat_id = public.my_flat() and user_id = auth.uid()
  and for_date between (now() at time zone 'Asia/Kolkata')::date - 3 and (now() at time zone 'Asia/Kolkata')::date);
create policy u on public.ratings for update to authenticated
  using (flat_id = public.my_flat() and user_id = auth.uid())
  with check (flat_id = public.my_flat() and user_id = auth.uid()
    and for_date between (now() at time zone 'Asia/Kolkata')::date - 3 and (now() at time zone 'Asia/Kolkata')::date);
create policy d on public.ratings for delete to authenticated using (flat_id = public.my_flat() and user_id = auth.uid());
create trigger stamp before insert or update on public.ratings for each row execute function public.stamp_name();
alter publication supabase_realtime add table public.ratings;

-- Each meal's "how was it?" alert goes out once.
create table public.rate_asks (
  flat_id uuid not null references public.flats(id) on delete cascade,
  for_date date not null,
  slot text not null,
  at timestamptz not null default now(),
  primary key (flat_id, for_date, slot)
);
alter table public.rate_asks enable row level security;
revoke all on public.rate_asks from anon, authenticated;

-- Bonus rule for the monthly report, shared by the flat.
alter table public.flats add column bonus_pct int not null default 80 check (bonus_pct between 0 and 100);
alter table public.flats add column bonus_amt int not null default 500 check (bonus_amt between 0 and 100000);
create or replace function public.set_bonus(p_pct int, p_amt int) returns void
language sql security definer set search_path = '' as $$
  update public.flats set bonus_pct = p_pct, bonus_amt = p_amt where id = public.my_flat()
$$;
revoke execute on function public.set_bonus from public, anon;
grant execute on function public.set_bonus to authenticated;

-- The cook sees today's thumbs on her screen.
create or replace function public.cook_data(p_token text) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'swaps', coalesce((select json_agg(json_build_object('week', s.week, 'day', s.day, 'slot', s.slot, 'dish', s.dish, 'by_name', s.by_name))
               from public.swaps s where s.flat_id = f.id and s.week >= current_date - 14), '[]'),
    'out', coalesce((select json_agg(o.item) from public.stock_out o where o.flat_id = f.id), '[]'),
    'prep', coalesce((select json_agg(json_build_object('for', p.for_date, 'by_name', p.by_name, 'at', p.at))
               from public.prep_done p where p.flat_id = f.id and p.for_date >= current_date - 1), '[]'),
    'pantry', coalesce((select json_agg(json_build_object('item', x.item, 'qty', x.qty, 'as_of', x.as_of, 'source', x.source))
               from public.pantry x where x.flat_id = f.id), '[]'),
    'cooked', coalesce((select json_agg(json_build_object('for', c.for_date, 'slot', c.slot, 'at', c.at))
               from public.meals_cooked c where c.flat_id = f.id and c.for_date >= current_date - 1), '[]'),
    'votes', coalesce((select json_agg(json_build_object('for', v.for_date, 'slot', v.slot, 'vote', v.vote))
               from public.ratings v where v.flat_id = f.id and v.for_date >= current_date - 1), '[]'))
  from public.flats f where f.cook_token = p_token
$$;

-- Every 15 minutes: ask "how was it?" an hour after the cook taps "ready" (or at 14:30 / 21:45 if she didn't).
create or replace function public.call_rateask() returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform net.http_get(url := 'https://flat-dish-picks.vercel.app/api/rateask',
    headers := jsonb_build_object('x-hook-secret', (select v from private.config where k = 'hook_secret')));
end $$;
revoke execute on function public.call_rateask from public, anon, authenticated;
select cron.schedule('rate-ask', '*/15 * * * *', 'select public.call_rateask()');
