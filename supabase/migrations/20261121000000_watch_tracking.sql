-- SURAKSHA device pairing and location breadcrumb history.
create table if not exists public.device_pairs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  device_id text not null unique check (device_id ~ '^[A-Za-z0-9_-]{3,48}$'),
  device_name text not null default 'SURAKSHA Watch',
  active boolean not null default true,
  token_hash text,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz
);
create table if not exists public.location_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  accuracy_m double precision,
  source text not null default 'website' check (source in ('website','website_sos','watch')),
  captured_at timestamptz not null default now()
);
create index if not exists location_history_user_time_idx on public.location_history(user_id, captured_at desc);
alter table public.device_pairs enable row level security;
alter table public.location_history enable row level security;
drop policy if exists "owners manage their device pairs" on public.device_pairs;
create policy "owners manage their device pairs" on public.device_pairs
for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "owner and accepted circle read location history" on public.location_history;
create policy "owner and accepted circle read location history" on public.location_history
for select to authenticated using (
  user_id = auth.uid() or exists (
    select 1 from public.trusted_invites i
    where i.status = 'accepted'
      and ((i.requester_id = auth.uid() and i.addressee_id = location_history.user_id)
        or (i.addressee_id = auth.uid() and i.requester_id = location_history.user_id))
  )
);
drop policy if exists "users insert own location history" on public.location_history;
create policy "users insert own location history" on public.location_history
for insert to authenticated with check (user_id = auth.uid());
do $$ begin
  alter publication supabase_realtime add table public.location_history;
exception when duplicate_object then null; when undefined_object then null; end $$;

-- Durable safe timers: expiry is evaluated by Supabase Cron even if the browser closes.
create table if not exists public.safety_timers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  expires_at timestamptz not null,
  status text not null default 'active' check (status in ('active','checked_in','cancelled','expired')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index if not exists safety_timers_active_expiry_idx on public.safety_timers(expires_at) where status='active';
alter table public.safety_timers enable row level security;
drop policy if exists "users manage own safety timers" on public.safety_timers;
create policy "users manage own safety timers" on public.safety_timers
for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());

create or replace function public.expire_suraksha_timers()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare expired_count integer;
begin
  with due as (
    update public.safety_timers
       set status='expired', resolved_at=now()
     where status='active' and expires_at <= now()
     returning id,user_id
  ), inserted as (
    insert into public.safety_events(user_id,event_type,message)
    select user_id,'missed_checkin','Safety timer expired without check-in'
    from due
    returning id
  )
  select count(*) into expired_count from inserted;
  return coalesce(expired_count,0);
end;
$$;

-- Remove an older schedule with the same name before registering the current job.
create extension if not exists pg_cron;
do $$
declare existing_job record;
begin
  for existing_job in select jobid from cron.job where jobname='suraksha-expire-timers' loop
    perform cron.unschedule(existing_job.jobid);
  end loop;
  perform cron.schedule('suraksha-expire-timers','* * * * *','select public.expire_suraksha_timers();');
end $$;
