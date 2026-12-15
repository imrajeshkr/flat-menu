-- Kitchen stock bank: how much of each ingredient we had at a moment (as_of).
-- The app subtracts every meal cooked after as_of, so the amount "now" is always an estimate
-- that scans, bills and taps reset.
create table public.pantry (
  flat_id uuid not null references public.flats(id) on delete cascade,
  item text not null check (char_length(item) between 1 and 40),
  qty numeric not null check (qty >= 0),
  as_of timestamptz not null default now(),
  source text not null default 'manual' check (source in ('scan','receipt','manual','cook','order')),
  by_name text,
  primary key (flat_id, item)
);
alter table public.pantry enable row level security;
revoke all on public.pantry from anon, authenticated;
grant select, insert, update, delete on public.pantry to authenticated;
create policy r on public.pantry for select to authenticated using (flat_id = public.my_flat());
create policy i on public.pantry for insert to authenticated with check (flat_id = public.my_flat());
create policy u on public.pantry for update to authenticated using (flat_id = public.my_flat()) with check (flat_id = public.my_flat());
create policy d on public.pantry for delete to authenticated using (flat_id = public.my_flat());
create trigger stamp before insert or update on public.pantry for each row execute function public.stamp_name();

-- Marked out (by anyone, including the cook) means the bank holds zero.
create or replace function public.out_to_pantry() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.pantry(flat_id, item, qty, as_of, source, by_name)
    values (new.flat_id, new.item, 0, now(), 'cook', new.by_name)
    on conflict (flat_id, item) do update set qty = 0, as_of = now(), source = 'cook', by_name = excluded.by_name;
  return null;
end $$;
create trigger out_to_pantry after insert on public.stock_out for each row execute function public.out_to_pantry();

-- Stock added (scan, bill, tap) clears the "out" flag.
create or replace function public.pantry_clears_out() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.qty > 0 then delete from public.stock_out where flat_id = new.flat_id and item = new.item; end if;
  return null;
end $$;
create trigger pantry_clears_out after insert or update on public.pantry for each row execute function public.pantry_clears_out();
revoke execute on function public.out_to_pantry, public.pantry_clears_out from public, anon, authenticated;

-- Bills and order screenshots show up in the feed.
alter table public.activity drop constraint activity_kind_check;
alter table public.activity add constraint activity_kind_check check (kind in ('swap','stock','prep','shop','fridge','join','receipt'));
drop policy i on public.activity;
create policy i on public.activity for insert to authenticated with check (flat_id = public.my_flat() and kind in ('shop','fridge','receipt'));

alter publication supabase_realtime add table public.pantry;
