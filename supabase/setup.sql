-- KindReply: database setup.
--
-- Run this ONCE: Supabase dashboard > SQL Editor > New query > paste everything > Run.
--
-- This project is shared with other apps. The script only creates things whose names start with
-- "reply_" and never changes or drops anything. Everything sits between "begin" and "commit", so
-- it is all or nothing: if a reply_ name is already taken, it stops and nothing is saved.
--
-- Reviews and replies are never stored. For replies, only the number per day is.

begin;

-- ---------------------------------------------------------------------------------------------
-- 1. BUSINESS DETAILS: one row per user.
-- The "check" lines are rules the database refuses to break, whatever the app sends.
-- ( ~ '\S' means "contains something other than spaces". )
-- ---------------------------------------------------------------------------------------------
create table public.reply_businesses (
  -- The owner. Deleting a user's account also deletes their details.
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (name ~ '\S' and char_length(name) <= 80),
  -- Same list as src/utils/businessTypes.js.
  type text not null check (type in (
    'Restaurant or cafe', 'Salon or barber', 'Shop', 'Home services',
    'Cleaning', 'Health and wellness', 'Auto', 'Other'
  )),
  sign_off text not null check (sign_off ~ '\S' and char_length(sign_off) <= 80),
  -- Optional phone or email for unhappy customers. "None" is null, never an empty text.
  contact text check (contact ~ '\S' and char_length(contact) <= 120)
);

-- ---------------------------------------------------------------------------------------------
-- 2. 18+ CONFIRMATION: a row here means this user said they are 18 or older.
-- ---------------------------------------------------------------------------------------------
create table public.reply_age_confirmations (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  confirmed_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------------------------
-- 3. DAILY COUNTS: how many replies each user asked for each day, and how many in total.
-- A new day simply starts a new row, so nothing has to be reset at midnight.
-- The total has its own table so that deleting an account can't lower it.
-- ---------------------------------------------------------------------------------------------
create table public.reply_daily_counts (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  replies integer not null default 0 check (replies >= 0),
  primary key (user_id, day)
);

create table public.reply_daily_totals (
  day date primary key,
  replies integer not null default 0 check (replies >= 0)
);

-- ---------------------------------------------------------------------------------------------
-- 4. WHO CAN DO WHAT
-- Row Level Security (RLS) means: no access to any row unless a policy below allows it.
-- "authenticated" is anyone logged in, "anon" is anyone who isn't.
-- ---------------------------------------------------------------------------------------------
alter table public.reply_businesses enable row level security;
alter table public.reply_age_confirmations enable row level security;
alter table public.reply_daily_counts enable row level security;
alter table public.reply_daily_totals enable row level security;

-- Start from nothing, then give back only what the app needs.
revoke all on public.reply_businesses, public.reply_age_confirmations,
  public.reply_daily_counts, public.reply_daily_totals from public, anon, authenticated;

-- Business details: users can see, add and change their own.
grant select, insert, update on public.reply_businesses to authenticated;

create policy "reply: see own business" on public.reply_businesses
  for select to authenticated using (user_id = (select auth.uid()));
create policy "reply: add own business" on public.reply_businesses
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "reply: change own business" on public.reply_businesses
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- 18+ confirmation: users can see and add their own. The database fills in the time.
grant select, insert (user_id) on public.reply_age_confirmations to authenticated;

create policy "reply: see own confirmation" on public.reply_age_confirmations
  for select to authenticated using (user_id = (select auth.uid()));
create policy "reply: add own confirmation" on public.reply_age_confirmations
  for insert to authenticated with check (user_id = (select auth.uid()));

-- Counts: users can only look at their own. They can't add, change or delete any.
grant select on public.reply_daily_counts to authenticated;

create policy "reply: see own counts" on public.reply_daily_counts
  for select to authenticated using (user_id = (select auth.uid()));

-- Totals: nobody has access. Only the functions below can use this table.

-- ---------------------------------------------------------------------------------------------
-- 5. FUNCTIONS
-- "security definer" lets these two functions use the count tables although users can't.
-- They always work on the logged-in user (auth.uid()), so nobody can pass in someone else's id.
-- ---------------------------------------------------------------------------------------------

-- How many replies the user has left today, and which limit was reached:
-- 'user_limit', 'total_limit' or null. This is the only place with the two limits.
-- (The screens also show the 20: DAILY_REPLIES in src/utils/limits.js.)
create function public.reply_today()
returns json
language plpgsql stable security definer set search_path = ''
as $$
declare
  user_max constant integer := 20;
  total_max constant integer := 200;
  today date := (now() at time zone 'America/Toronto')::date;
  mine integer;
  everyone integer;
begin
  if auth.uid() is null then
    raise exception 'Not logged in' using errcode = '42501';
  end if;

  select replies into mine from public.reply_daily_counts
    where user_id = auth.uid() and day = today;
  select replies into everyone from public.reply_daily_totals where day = today;
  -- No row yet means nothing was used today.
  mine := coalesce(mine, 0);
  everyone := coalesce(everyone, 0);

  return json_build_object(
    'left', greatest(user_max - mine, 0),
    'limit_reached', case
      when mine >= user_max then 'user_limit'
      when everyone >= total_max then 'total_limit'
    end
  );
end;
$$;

-- Checks the 18+ confirmation and both limits, then counts one reply, all in one step.
-- Returns 'ok', 'age', 'user_limit' or 'total_limit'. Only 'ok' adds to the counts.
-- It can only ever add. Nothing a user can call lowers a count.
create function public.reply_count_one()
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  today date := (now() at time zone 'America/Toronto')::date;
  reached text;
begin
  if auth.uid() is null then
    raise exception 'Not logged in' using errcode = '42501';
  end if;

  if not exists (select from public.reply_age_confirmations where user_id = auth.uid()) then
    return 'age';
  end if;

  -- Lock today's total. Requests at the same moment now wait here and go one by one, so each
  -- one sees the counts left by the one before it. The lock ends when this function is done.
  insert into public.reply_daily_totals (day) values (today) on conflict do nothing;
  perform from public.reply_daily_totals where day = today for update;

  reached := public.reply_today() ->> 'limit_reached';
  if reached is not null then
    return reached;
  end if;

  update public.reply_daily_totals set replies = replies + 1 where day = today;
  insert into public.reply_daily_counts as counts (user_id, day, replies)
    values (auth.uid(), today, 1)
    on conflict (user_id, day) do update set replies = counts.replies + 1;
  return 'ok';
end;
$$;

-- Only logged-in users can call them.
revoke all on function public.reply_today(), public.reply_count_one() from public, anon;
grant execute on function public.reply_today(), public.reply_count_one() to authenticated;

commit;
