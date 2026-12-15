-- Tables behind the nine screens: out-of-stock, activity feed, shopping ticks, fridge, night-before prep.

create table public.stock_out (
  flat_id uuid not null references public.flats(id) on delete cascade,
  item text not null check (char_length(item) between 1 and 40),
  by_name text,
  at timestamptz not null default now(),
  primary key (flat_id, item)
);

create table public.activity (
  id bigint generated always as identity primary key,
  flat_id uuid not null references public.flats(id) on delete cascade,
  kind text not null check (kind in ('swap','stock','prep','shop','fridge','join')),
  data jsonb not null default '{}',
  by_user uuid,
  by_name text,
  at timestamptz not null default now()
);
create index activity_recent on public.activity(flat_id, at desc);

create table public.shop_ticks (
  flat_id uuid not null references public.flats(id) on delete cascade,
  week date not null,
  item text not null check (char_length(item) between 1 and 40),
  by_name text,
  at timestamptz not null default now(),
  primary key (flat_id, week, item)
);

create table public.fridge_items (
  flat_id uuid not null references public.flats(id) on delete cascade,
  item text not null check (char_length(item) between 1 and 40),
  by_name text,
  at timestamptz not null default now(),
  primary key (flat_id, item)
);

create table public.prep_done (
  flat_id uuid not null references public.flats(id) on delete cascade,
  for_date date not null,
  by_name text,
  at timestamptz not null default now(),
  primary key (flat_id, for_date)
);

-- Name stamping for member writes.
create or replace function public.stamp_name() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null then
    new.by_name := (select name from public.members where user_id = auth.uid() limit 1);
  end if;
  return new;
end $$;
create trigger stamp before insert or update on public.stock_out for each row execute function public.stamp_name();
create trigger stamp before insert or update on public.shop_ticks for each row execute function public.stamp_name();
create trigger stamp before insert or update on public.fridge_items for each row execute function public.stamp_name();
create trigger stamp before insert or update on public.prep_done for each row execute function public.stamp_name();

create or replace function public.activity_stamp() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null then
    new.by_user := auth.uid();
    new.by_name := (select name from public.members where user_id = auth.uid() limit 1);
  end if;
  new.at := now();
  return new;
end $$;
create trigger stamp before insert on public.activity for each row execute function public.activity_stamp();

-- Feed entries written by the database itself.
create or replace function public.log_swap() returns trigger
language plpgsql security definer set search_path = '' as $$
declare r public.swaps := coalesce(new, old);
begin
  if tg_op = 'UPDATE' and new.dish = old.dish then return new; end if;
  insert into public.activity(flat_id, kind, data) values (r.flat_id, 'swap', jsonb_build_object(
    'week', r.week, 'day', r.day, 'slot', r.slot,
    'from', case when tg_op = 'INSERT' then null else old.dish end,
    'to', case when tg_op = 'DELETE' then null else new.dish end));
  return null;
end $$;
create trigger log_swap after insert or update or delete on public.swaps for each row execute function public.log_swap();

create or replace function public.log_stock() returns trigger
language plpgsql security definer set search_path = '' as $$
declare r public.stock_out := coalesce(new, old);
begin
  insert into public.activity(flat_id, kind, data, by_name)
    values (r.flat_id, 'stock', jsonb_build_object('item', r.item, 'out', tg_op = 'INSERT'),
            case when tg_op = 'INSERT' then new.by_name else null end);
  return null;
end $$;
create trigger log_stock after insert or delete on public.stock_out for each row execute function public.log_stock();

create or replace function public.log_prep() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.activity(flat_id, kind, data, by_name) values (new.flat_id, 'prep', jsonb_build_object('for', new.for_date), new.by_name);
  return null;
end $$;
create trigger log_prep after insert on public.prep_done for each row execute function public.log_prep();

create or replace function public.log_join() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.activity(flat_id, kind, by_user, by_name) values (new.flat_id, 'join', new.user_id, new.name);
  return null;
end $$;
create trigger log_join after insert on public.members for each row execute function public.log_join();

alter table public.stock_out enable row level security;
alter table public.activity enable row level security;
alter table public.shop_ticks enable row level security;
alter table public.fridge_items enable row level security;
alter table public.prep_done enable row level security;
revoke all on public.stock_out, public.activity, public.shop_ticks, public.fridge_items, public.prep_done from anon, authenticated;
grant select, insert, delete on public.stock_out, public.shop_ticks, public.fridge_items, public.prep_done to authenticated;
grant select on public.activity to authenticated;
grant insert (flat_id, kind, data) on public.activity to authenticated;

create policy r on public.stock_out for select to authenticated using (flat_id = public.my_flat());
create policy i on public.stock_out for insert to authenticated with check (flat_id = public.my_flat());
create policy d on public.stock_out for delete to authenticated using (flat_id = public.my_flat());
create policy r on public.shop_ticks for select to authenticated using (flat_id = public.my_flat());
create policy i on public.shop_ticks for insert to authenticated with check (flat_id = public.my_flat());
create policy d on public.shop_ticks for delete to authenticated using (flat_id = public.my_flat());
create policy r on public.fridge_items for select to authenticated using (flat_id = public.my_flat());
create policy i on public.fridge_items for insert to authenticated with check (flat_id = public.my_flat());
create policy d on public.fridge_items for delete to authenticated using (flat_id = public.my_flat());
create policy r on public.prep_done for select to authenticated using (flat_id = public.my_flat());
create policy i on public.prep_done for insert to authenticated with check (flat_id = public.my_flat());
create policy d on public.prep_done for delete to authenticated using (flat_id = public.my_flat());
create policy r on public.activity for select to authenticated using (flat_id = public.my_flat());
create policy i on public.activity for insert to authenticated with check (flat_id = public.my_flat() and kind in ('shop','fridge'));

-- Join screen preview: which flat a code is for.
create or replace function public.invite_preview(p_code text) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('flat', f.name,
    'by', (select name from public.members m where m.user_id = i.created_by),
    'members', (select json_agg(name order by joined_at) from public.members m where m.flat_id = f.id))
  from public.invites i join public.flats f on f.id = i.flat_id
  where i.code = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'))
    and i.used_at is null and i.expires_at > now()
$$;

-- Cook link: everything the cook screen needs, read-only.
create or replace function public.cook_data(p_token text) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'swaps', coalesce((select json_agg(json_build_object('week', s.week, 'day', s.day, 'slot', s.slot, 'dish', s.dish, 'by_name', s.by_name))
               from public.swaps s where s.flat_id = f.id and s.week >= current_date - 14), '[]'),
    'out', coalesce((select json_agg(o.item) from public.stock_out o where o.flat_id = f.id), '[]'),
    'prep', coalesce((select json_agg(json_build_object('for', p.for_date, 'by_name', p.by_name, 'at', p.at))
               from public.prep_done p where p.flat_id = f.id and p.for_date >= current_date - 1), '[]'))
  from public.flats f where f.cook_token = p_token
$$;

-- The cook can mark an item out ("khatam") or back in.
create or replace function public.cook_mark(p_token text, p_item text, p_out boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare f uuid;
begin
  select id into f from public.flats where cook_token = p_token;
  if f is null then raise exception 'Link not valid'; end if;
  if p_out then
    insert into public.stock_out(flat_id, item, by_name) values (f, left(p_item, 40), 'Cook') on conflict do nothing;
  else
    delete from public.stock_out where flat_id = f and item = p_item;
  end if;
end $$;

revoke execute on function public.stamp_name, public.activity_stamp, public.log_swap, public.log_stock, public.log_prep, public.log_join,
  public.invite_preview, public.cook_data, public.cook_mark from public, anon;
grant execute on function public.invite_preview to authenticated;
grant execute on function public.cook_data, public.cook_mark to anon, authenticated;
drop function public.cook_swaps(text);

alter publication supabase_realtime add table public.stock_out, public.activity, public.shop_ticks, public.fridge_items, public.prep_done, public.members;

create or replace function public.rename_flat(p_name text) returns void
language sql security definer set search_path = '' as $$
  update public.flats set name = left(coalesce(nullif(trim(p_name), ''), name), 40) where id = public.my_flat()
$$;
revoke execute on function public.rename_flat from public, anon;
grant execute on function public.rename_flat to authenticated;
