-- ============================================================
-- Halo Database Schema
-- Run this in your Supabase SQL editor (Dashboard → SQL Editor)
-- Global, intent-verified relationship platform for serious adults
-- ============================================================

create extension if not exists "uuid-ossp";

-- ── PROFILES ────────────────────────────────────────────────────
create table public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  name          text not null,
  age           int  not null check (age >= 18 and age <= 100),
  country       text not null,
  city          text not null,
  occupation    text,
  status        text not null check (status in ('widowed','divorced','single','separated')),
  religion      text,
  seeking       text,
  bio           text,
  interests     text[]  default '{}',
  avatar_color  text    default '#C4633A',
  avatar_bg     text    default '#F2E4DA',

  -- Verification
  phone         text unique,
  photo_url     text,
  moderator_ok  boolean default false,
  verified      boolean generated always as (moderator_ok) stored,

  -- Subscription
  plan          text default 'free' check (plan in ('free','plus')),
  plan_renews_at timestamptz,

  -- Monthly usage counters (reset by a scheduled job / on read)
  intros_used_this_month   int default 0,
  matches_used_this_month  int default 0,
  usage_period_start       timestamptz default date_trunc('month', now()),

  -- Soft delete / ban / auto-restrict
  is_active     boolean default true,
  restricted    boolean default false,   -- auto-set true after 3 reports
  banned_at     timestamptz,
  banned_reason text,

  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- ── MONTHLY USAGE RESET ─────────────────────────────────────────
-- Called lazily whenever a user's usage is checked; resets counters
-- if we've rolled into a new calendar month since usage_period_start.
create or replace function public.reset_usage_if_new_period(p_user_id uuid)
returns void language plpgsql security definer as $$
begin
  update public.profiles
  set intros_used_this_month = 0,
      matches_used_this_month = 0,
      usage_period_start = date_trunc('month', now())
  where id = p_user_id
    and usage_period_start < date_trunc('month', now());
end;
$$;

-- ── PASSES (soft decline) ───────────────────────────────────────
-- Recording a pass removes a profile from someone's rotation
-- permanently, with no notification to either side.
create table public.passes (
  id          uuid primary key default uuid_generate_v4(),
  passer_id   uuid not null references public.profiles(id) on delete cascade,
  passed_id   uuid not null references public.profiles(id) on delete cascade,
  created_at  timestamptz default now(),
  unique (passer_id, passed_id)
);

-- ── LIKES ───────────────────────────────────────────────────────
create table public.likes (
  id          uuid primary key default uuid_generate_v4(),
  liker_id    uuid not null references public.profiles(id) on delete cascade,
  liked_id    uuid not null references public.profiles(id) on delete cascade,
  created_at  timestamptz default now(),
  unique (liker_id, liked_id)
);

-- ── MATCHES ─────────────────────────────────────────────────────
create table public.matches (
  id          uuid primary key default uuid_generate_v4(),
  user_a      uuid not null references public.profiles(id) on delete cascade,
  user_b      uuid not null references public.profiles(id) on delete cascade,
  created_at  timestamptz default now(),
  check (user_a < user_b),
  unique (user_a, user_b)
);

create or replace function public.handle_mutual_like()
returns trigger language plpgsql security definer as $$
declare
  v_a uuid;
  v_b uuid;
begin
  if exists (
    select 1 from public.likes
    where liker_id = new.liked_id and liked_id = new.liker_id
  ) then
    v_a := least(new.liker_id, new.liked_id);
    v_b := greatest(new.liker_id, new.liked_id);
    insert into public.matches (user_a, user_b)
    values (v_a, v_b)
    on conflict do nothing;
  end if;
  return new;
end;
$$;

create trigger on_like_created
  after insert on public.likes
  for each row execute function public.handle_mutual_like();

-- ── CONVERSATIONS ────────────────────────────────────────────────
-- A conversation is created on match, but stays "pending" (no messages)
-- until one side spends an Intro to send the first message.
create table public.conversations (
  id              uuid primary key default uuid_generate_v4(),
  match_id        uuid not null references public.matches(id) on delete cascade unique,
  intro_sent_by   uuid references public.profiles(id),   -- who spent the Intro
  intro_sent_at   timestamptz,
  created_at      timestamptz default now(),
  last_message_at timestamptz default now()
);

create or replace function public.handle_new_match()
returns trigger language plpgsql security definer as $$
begin
  insert into public.conversations (match_id) values (new.id);
  return new;
end;
$$;

create trigger on_match_created
  after insert on public.matches
  for each row execute function public.handle_new_match();

-- ── MESSAGES ────────────────────────────────────────────────────
create table public.messages (
  id              uuid primary key default uuid_generate_v4(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id       uuid not null references public.profiles(id) on delete cascade,
  body            text not null,
  read_at         timestamptz,
  created_at      timestamptz default now()
);

create or replace function public.handle_new_message()
returns trigger language plpgsql security definer as $$
begin
  update public.conversations
  set last_message_at = new.created_at
  where id = new.conversation_id;
  return new;
end;
$$;

create trigger on_message_created
  after insert on public.messages
  for each row execute function public.handle_new_message();

-- ── REPORTS ─────────────────────────────────────────────────────
create table public.reports (
  id            uuid primary key default uuid_generate_v4(),
  reporter_id   uuid not null references public.profiles(id) on delete cascade,
  reported_id   uuid not null references public.profiles(id) on delete cascade,
  reason        text not null,
  detail        text,
  status        text default 'pending' check (status in ('pending','reviewed','actioned','dismissed')),
  created_at    timestamptz default now(),
  unique (reporter_id, reported_id, reason)
);

-- Auto-restrict an account after 3 distinct reports
create or replace function public.handle_new_report()
returns trigger language plpgsql security definer as $$
declare
  v_report_count int;
begin
  select count(distinct reporter_id) into v_report_count
  from public.reports
  where reported_id = new.reported_id;

  if v_report_count >= 3 then
    update public.profiles
    set restricted = true
    where id = new.reported_id;
  end if;

  return new;
end;
$$;

create trigger on_report_created
  after insert on public.reports
  for each row execute function public.handle_new_report();

-- ── ROW LEVEL SECURITY ──────────────────────────────────────────
alter table public.profiles      enable row level security;
alter table public.likes         enable row level security;
alter table public.passes        enable row level security;
alter table public.matches       enable row level security;
alter table public.conversations enable row level security;
alter table public.messages      enable row level security;
alter table public.reports       enable row level security;

create policy "Active unrestricted profiles are visible to authenticated users"
  on public.profiles for select
  using (auth.role() = 'authenticated' and is_active = true and restricted = false);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can see all likes"
  on public.likes for select
  using (auth.role() = 'authenticated');

create policy "Users can insert their own likes"
  on public.likes for insert
  with check (auth.uid() = liker_id);

create policy "Users can delete their own likes"
  on public.likes for delete
  using (auth.uid() = liker_id);

create policy "Users can see their own passes"
  on public.passes for select
  using (auth.uid() = passer_id);

create policy "Users can insert their own passes"
  on public.passes for insert
  with check (auth.uid() = passer_id);

create policy "Match participants can view their matches"
  on public.matches for select
  using (auth.uid() = user_a or auth.uid() = user_b);

create policy "Conversation participants can view"
  on public.conversations for select
  using (
    exists (
      select 1 from public.matches m
      where m.id = match_id
      and (m.user_a = auth.uid() or m.user_b = auth.uid())
    )
  );

create policy "Conversation participants can update (send intro)"
  on public.conversations for update
  using (
    exists (
      select 1 from public.matches m
      where m.id = match_id
      and (m.user_a = auth.uid() or m.user_b = auth.uid())
    )
  );

create policy "Participants can read messages"
  on public.messages for select
  using (
    exists (
      select 1 from public.conversations c
      join public.matches m on m.id = c.match_id
      where c.id = conversation_id
      and (m.user_a = auth.uid() or m.user_b = auth.uid())
    )
  );

create policy "Participants can send messages"
  on public.messages for insert
  with check (
    auth.uid() = sender_id and
    exists (
      select 1 from public.conversations c
      join public.matches m on m.id = c.match_id
      where c.id = conversation_id
      and (m.user_a = auth.uid() or m.user_b = auth.uid())
    )
  );

create policy "Users can submit reports"
  on public.reports for insert
  with check (auth.uid() = reporter_id);

create policy "Users can view their own reports"
  on public.reports for select
  using (auth.uid() = reporter_id);

-- ── REALTIME ────────────────────────────────────────────────────
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.conversations;

-- ── INDEXES ─────────────────────────────────────────────────────
create index on public.likes (liked_id);
create index on public.passes (passed_id);
create index on public.matches (user_a);
create index on public.matches (user_b);
create index on public.messages (conversation_id, created_at desc);
create index on public.conversations (last_message_at desc);
create index on public.profiles (country, city);
create index on public.profiles (verified);
create index on public.profiles (plan);
