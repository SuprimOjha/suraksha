-- SURAKSHA cloud foundation for Supabase (run once in Supabase SQL Editor).
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,24}$'),
  display_name text not null check (char_length(display_name) between 2 and 80),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_suraksha_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    lower(coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1))),
    coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), 'SURAKSHA User')
  )
  on conflict (id) do update set
    username = excluded.username,
    display_name = excluded.display_name;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_suraksha on auth.users;
create trigger on_auth_user_created_suraksha
after insert on auth.users
for each row execute procedure public.handle_new_suraksha_user();

create table if not exists public.trusted_invites (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted')),
  created_at timestamptz not null default now(),
  unique (requester_id, addressee_id),
  check (requester_id <> addressee_id)
);

create table if not exists public.safety_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_type text not null check (event_type in ('sos','missed_checkin')),
  message text not null default '',
  latitude double precision,
  longitude double precision,
  gps_accuracy_m double precision,
  created_at timestamptz not null default now(),
  check ((latitude is null and longitude is null) or
    (latitude between -90 and 90 and longitude between -180 and 180))
);

create table if not exists public.live_locations (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  accuracy_m double precision,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.trusted_invites enable row level security;
alter table public.safety_events enable row level security;
alter table public.live_locations enable row level security;

drop policy if exists "profiles readable by authenticated users" on public.profiles;
create policy "profiles readable by authenticated users" on public.profiles
for select to authenticated using (true);

drop policy if exists "invite participants can read" on public.trusted_invites;
create policy "invite participants can read" on public.trusted_invites
for select to authenticated using (auth.uid() in (requester_id, addressee_id));
drop policy if exists "users can send invites" on public.trusted_invites;
create policy "users can send invites" on public.trusted_invites
for insert to authenticated with check (requester_id = auth.uid());
drop policy if exists "recipient can accept invite" on public.trusted_invites;
create policy "recipient can accept invite" on public.trusted_invites
for update to authenticated using (addressee_id = auth.uid() and status = 'pending')
with check (addressee_id = auth.uid() and status = 'accepted');

drop policy if exists "event owner and trusted circle can read" on public.safety_events;
create policy "event owner and trusted circle can read" on public.safety_events
for select to authenticated using (
  user_id = auth.uid() or exists (
    select 1 from public.trusted_invites i
    where i.status = 'accepted'
      and ((i.requester_id = auth.uid() and i.addressee_id = safety_events.user_id)
        or (i.addressee_id = auth.uid() and i.requester_id = safety_events.user_id))
  )
);
drop policy if exists "users can create own events" on public.safety_events;
create policy "users can create own events" on public.safety_events
for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "location owner and trusted circle can read" on public.live_locations;
create policy "location owner and trusted circle can read" on public.live_locations
for select to authenticated using (
  user_id = auth.uid() or exists (
    select 1 from public.trusted_invites i
    where i.status = 'accepted'
      and ((i.requester_id = auth.uid() and i.addressee_id = live_locations.user_id)
        or (i.addressee_id = auth.uid() and i.requester_id = live_locations.user_id))
  )
);
drop policy if exists "users can write own location" on public.live_locations;
create policy "users can write own location" on public.live_locations
for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "users can update own location" on public.live_locations;
create policy "users can update own location" on public.live_locations
for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Enable realtime for the tables consumed by the dashboard.
do $$ begin
  alter publication supabase_realtime add table public.trusted_invites;
exception when duplicate_object then null;
when undefined_object then null;
end $$;
do $$ begin
  alter publication supabase_realtime add table public.safety_events;
exception when duplicate_object then null;
when undefined_object then null;
end $$;
do $$ begin
  alter publication supabase_realtime add table public.live_locations;
exception when duplicate_object then null;
when undefined_object then null;
end $$;
