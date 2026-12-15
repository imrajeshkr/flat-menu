-- Flat Menu: one flat, invite-only members, shared swaps, read-only cook link.
create extension if not exists pgcrypto with schema extensions;

create table public.flats (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Our flat',
  cook_token text not null unique default encode(extensions.gen_random_bytes(12), 'hex'),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.members (
  flat_id uuid not null references public.flats(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 30),
  email text,
  role text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  primary key (flat_id, user_id)
);
create unique index members_one_flat on public.members(user_id);

create table public.invites (
  code text primary key,
  flat_id uuid not null references public.flats(id) on delete cascade,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days',
  used_by uuid references auth.users(id),
  used_at timestamptz
);

create table public.swaps (
  flat_id uuid not null references public.flats(id) on delete cascade,
  week date not null,
  day text not null check (day in ('Mon','Tue','Wed','Thu','Fri','Sat')),
  slot text not null check (slot in ('L','D')),
  dish text not null check (dish ~ '^[a-z0-9-]{1,40}$'),
  by_user uuid references auth.users(id),
  by_name text,
  at timestamptz not null default now(),
  primary key (flat_id, week, day, slot)
);

-- The caller's flat (null if not a member).
create or replace function public.my_flat() returns uuid
language sql stable security definer set search_path = '' as $$
  select flat_id from public.members where user_id = auth.uid() limit 1
$$;

-- Who made a swap comes from the server, never the client.
create or replace function public.swaps_stamp() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.by_user := auth.uid();
  new.by_name := (select name from public.members where user_id = auth.uid() limit 1);
  new.at := now();
  return new;
end $$;
create trigger swaps_stamp before insert or update on public.swaps
  for each row execute function public.swaps_stamp();

alter table public.flats enable row level security;
alter table public.members enable row level security;
alter table public.invites enable row level security;
alter table public.swaps enable row level security;

revoke all on public.flats, public.members, public.invites, public.swaps from anon, authenticated;
grant select on public.flats, public.members, public.invites to authenticated;
grant update (name) on public.members to authenticated;
grant select, insert, update, delete on public.swaps to authenticated;

create policy flats_read on public.flats for select to authenticated using (id = public.my_flat());
create policy members_read on public.members for select to authenticated using (flat_id = public.my_flat());
create policy members_rename on public.members for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy invites_read on public.invites for select to authenticated using (flat_id = public.my_flat());
create policy swaps_read on public.swaps for select to authenticated using (flat_id = public.my_flat());
create policy swaps_add on public.swaps for insert to authenticated with check (flat_id = public.my_flat());
create policy swaps_change on public.swaps for update to authenticated
  using (flat_id = public.my_flat()) with check (flat_id = public.my_flat());
create policy swaps_remove on public.swaps for delete to authenticated using (flat_id = public.my_flat());

-- Where the signed-in person stands.
create or replace function public.flat_status() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'member', exists(select 1 from public.members where user_id = auth.uid()),
    'flat_exists', exists(select 1 from public.flats))
$$;

-- The very first person starts the flat; everyone after needs an invite.
create or replace function public.start_flat(p_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare f uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  perform pg_advisory_xact_lock(7001);
  if exists(select 1 from public.flats) then raise exception 'The flat already exists. Ask a flatmate for an invite code.'; end if;
  insert into public.flats(created_by) values (auth.uid()) returning id into f;
  insert into public.members(flat_id, user_id, name, email, role)
    values (f, auth.uid(), left(coalesce(nullif(trim(p_name), ''), 'Me'), 30), auth.jwt()->>'email', 'owner');
  return f;
end $$;

-- A one-time code, valid 7 days.
create or replace function public.create_invite() returns text
language plpgsql security definer set search_path = '' as $$
declare f uuid := public.my_flat(); c text; abc text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
begin
  if f is null then raise exception 'Only flat members can invite'; end if;
  loop
    c := '';
    for i in 1..6 loop c := c || substr(abc, 1 + (get_byte(extensions.gen_random_bytes(1), 0) % length(abc)), 1); end loop;
    exit when not exists(select 1 from public.invites where code = c);
  end loop;
  insert into public.invites(code, flat_id, created_by) values (c, f, auth.uid());
  return c;
end $$;

create or replace function public.join_flat(p_code text, p_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare inv public.invites;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if public.my_flat() is not null then return public.my_flat(); end if;
  select * into inv from public.invites
    where code = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'))
      and used_at is null and expires_at > now()
    for update;
  if not found then raise exception 'That code is wrong, used or expired. Ask for a new one.'; end if;
  insert into public.members(flat_id, user_id, name, email)
    values (inv.flat_id, auth.uid(), left(coalesce(nullif(trim(p_name), ''), 'Flatmate'), 30), auth.jwt()->>'email');
  update public.invites set used_by = auth.uid(), used_at = now() where code = inv.code;
  return inv.flat_id;
end $$;

-- Read-only menu changes for the cook's link (no sign-in).
create or replace function public.cook_swaps(p_token text) returns table(week date, day text, slot text, dish text, by_name text)
language sql stable security definer set search_path = '' as $$
  select s.week, s.day, s.slot, s.dish, s.by_name from public.swaps s
  join public.flats f on f.id = s.flat_id
  where f.cook_token = p_token and s.week >= current_date - 14
$$;

revoke execute on function public.my_flat, public.swaps_stamp, public.flat_status, public.start_flat,
  public.create_invite, public.join_flat, public.cook_swaps from public, anon;
grant execute on function public.my_flat, public.flat_status, public.start_flat,
  public.create_invite, public.join_flat to authenticated;
grant execute on function public.cook_swaps to anon, authenticated;

alter publication supabase_realtime add table public.swaps;
