-- Cook side: "बन गया" (meal cooked) and "भिगो दिया" (soaked), plus stock levels on the cook link.
-- meals_cooked is also what flatmates will rate later.
create table public.meals_cooked (
  flat_id uuid not null references public.flats(id) on delete cascade,
  for_date date not null,
  slot text not null check (slot in ('L','D')),
  dish text not null check (dish ~ '^[a-z0-9-]{1,40}$'),
  at timestamptz not null default now(),
  primary key (flat_id, for_date, slot)
);
alter table public.meals_cooked enable row level security;
revoke all on public.meals_cooked from anon, authenticated;
grant select on public.meals_cooked to authenticated;
create policy r on public.meals_cooked for select to authenticated using (flat_id = public.my_flat());

alter table public.activity drop constraint activity_kind_check;
alter table public.activity add constraint activity_kind_check check (kind in ('swap','stock','prep','shop','fridge','join','receipt','cooked'));

create or replace function public.cook_done(p_token text, p_date date, p_slot text, p_dish text, p_done boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare f uuid;
begin
  select id into f from public.flats where cook_token = p_token;
  if f is null then raise exception 'Link not valid'; end if;
  if p_date not between current_date - 2 and current_date + 2 then raise exception 'Only today'; end if;
  if p_done then
    insert into public.meals_cooked(flat_id, for_date, slot, dish) values (f, p_date, p_slot, p_dish)
      on conflict (flat_id, for_date, slot) do update set dish = excluded.dish, at = now();
    insert into public.activity(flat_id, kind, data, by_name) values (f, 'cooked', jsonb_build_object('for', p_date, 'slot', p_slot, 'dish', p_dish), 'Cook');
  else
    delete from public.meals_cooked where flat_id = f and for_date = p_date and slot = p_slot;
  end if;
end $$;

create or replace function public.cook_soaked(p_token text, p_for date, p_done boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare f uuid;
begin
  select id into f from public.flats where cook_token = p_token;
  if f is null then raise exception 'Link not valid'; end if;
  if p_for not between current_date - 1 and current_date + 3 then raise exception 'Only tomorrow'; end if;
  if p_done then insert into public.prep_done(flat_id, for_date, by_name) values (f, p_for, 'Cook') on conflict do nothing;
  else delete from public.prep_done where flat_id = f and for_date = p_for; end if;
end $$;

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
               from public.meals_cooked c where c.flat_id = f.id and c.for_date >= current_date - 1), '[]'))
  from public.flats f where f.cook_token = p_token
$$;

revoke execute on function public.cook_done, public.cook_soaked from public;
grant execute on function public.cook_done, public.cook_soaked to anon, authenticated;
alter publication supabase_realtime add table public.meals_cooked;

-- Flatmates' phones hear "lunch is ready" too.
create or replace function public.notify_activity() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.kind in ('swap','stock','join','cooked') then
    perform net.http_post(
      url := 'https://flat-dish-picks.vercel.app/api/notify',
      body := jsonb_build_object('id', new.id),
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', (select v from private.config where k = 'hook_secret')));
  end if;
  return null;
end $$;
