-- AXP Tracker: Full Migration
-- Run this in the Supabase SQL Editor

-- 1. Profiles (extends auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  full_name text not null default '',
  email text not null default '',
  position text not null default '',
  role text not null default 'player' check (role in ('admin', 'owner', 'player')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Anyone can read profiles
create policy "Profiles are viewable by everyone"
  on public.profiles for select using (true);

-- Users can update own profile (but not change role)
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select role from public.profiles where id = auth.uid())
  );

-- Admins can update any profile
create policy "Admins can update any profile"
  on public.profiles for update using (
    (select role from public.profiles where id = auth.uid()) = 'admin'
  );

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, full_name, email, position)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'position', '')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Teams
create table public.teams (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  created_by uuid references public.profiles(id) not null,
  created_at timestamptz not null default now()
);

alter table public.teams enable row level security;

create policy "Teams are viewable by everyone"
  on public.teams for select using (true);

create policy "Admins can create teams"
  on public.teams for insert with check (
    (select role from public.profiles where id = auth.uid()) = 'admin'
  );

create policy "Admins can update teams"
  on public.teams for update using (
    (select role from public.profiles where id = auth.uid()) = 'admin'
  );

create policy "Admins can delete teams"
  on public.teams for delete using (
    (select role from public.profiles where id = auth.uid()) = 'admin'
  );

-- 3. Team Members
create table public.team_members (
  id uuid default gen_random_uuid() primary key,
  team_id uuid references public.teams(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  joined_at timestamptz not null default now(),
  unique (team_id, user_id)
);

alter table public.team_members enable row level security;

create policy "Team members are viewable by everyone"
  on public.team_members for select using (true);

create policy "Admins and owners can manage team members"
  on public.team_members for insert with check (
    (select role from public.profiles where id = auth.uid()) in ('admin', 'owner')
  );

create policy "Users can insert own membership (accepting invite)"
  on public.team_members for insert with check (
    auth.uid() = user_id
  );

create policy "Admins and owners can delete team members"
  on public.team_members for delete using (
    (select role from public.profiles where id = auth.uid()) in ('admin', 'owner')
  );

-- 4. Matches
create table public.matches (
  id uuid default gen_random_uuid() primary key,
  team_id uuid references public.teams(id) on delete cascade not null,
  opponent text not null default '',
  match_date date not null default current_date,
  status text not null default 'open' check (status in ('open', 'closed')),
  created_by uuid references public.profiles(id) not null,
  created_at timestamptz not null default now()
);

alter table public.matches enable row level security;

create policy "Matches are viewable by team members"
  on public.matches for select using (
    team_id in (select team_id from public.team_members where user_id = auth.uid())
    or (select role from public.profiles where id = auth.uid()) = 'admin'
  );

create policy "Owners and admins can create matches"
  on public.matches for insert with check (
    (select role from public.profiles where id = auth.uid()) in ('admin', 'owner')
  );

create policy "Owners and admins can update matches"
  on public.matches for update using (
    (select role from public.profiles where id = auth.uid()) in ('admin', 'owner')
  );

-- 5. Match Sheets
create table public.match_sheets (
  id uuid default gen_random_uuid() primary key,
  match_id uuid references public.matches(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  actions jsonb not null default '{}',
  total_axp real not null default 0,
  rating real not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (match_id, user_id)
);

alter table public.match_sheets enable row level security;

create policy "Match sheets viewable by team members and admins"
  on public.match_sheets for select using (
    match_id in (
      select m.id from public.matches m
      join public.team_members tm on tm.team_id = m.team_id
      where tm.user_id = auth.uid()
    )
    or (select role from public.profiles where id = auth.uid()) = 'admin'
  );

create policy "Players can insert own sheets for open matches"
  on public.match_sheets for insert with check (
    auth.uid() = user_id
    and (select status from public.matches where id = match_id) = 'open'
  );

create policy "Players can update own sheets for open matches"
  on public.match_sheets for update using (
    auth.uid() = user_id
    and (select status from public.matches where id = match_id) = 'open'
  );

-- 6. Team Invites
create table public.team_invites (
  id uuid default gen_random_uuid() primary key,
  team_id uuid references public.teams(id) on delete cascade not null,
  invited_by uuid references public.profiles(id) not null,
  invited_user_id uuid references public.profiles(id) not null,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  unique (team_id, invited_user_id)
);

alter table public.team_invites enable row level security;

create policy "Users can see their own invites"
  on public.team_invites for select using (
    invited_user_id = auth.uid()
    or invited_by = auth.uid()
    or (select role from public.profiles where id = auth.uid()) in ('admin', 'owner')
  );

create policy "Owners and admins can create invites"
  on public.team_invites for insert with check (
    (select role from public.profiles where id = auth.uid()) in ('admin', 'owner')
  );

create policy "Invited user can update invite status"
  on public.team_invites for update using (
    invited_user_id = auth.uid()
  );

create policy "Owners and admins can delete invites"
  on public.team_invites for delete using (
    invited_by = auth.uid()
    or (select role from public.profiles where id = auth.uid()) in ('admin', 'owner')
  );
