-- One profile row per signed-in user. owner_id is text because auth.uid() returns text.
create table public.user_profiles (
  owner_id          text primary key default auth.uid()
                    references auth."user"(id) on delete cascade,
  gender            text check (gender in ('female', 'male')),
  interests         text[] not null default '{}' check (cardinality(interests) <= 4),
  current_era       smallint not null default 1 check (current_era between 1 and 4),
  xp                integer not null default 0 check (xp >= 0),
  unlocked_node_ids uuid[] not null default '{}',
  badges            text[] not null default '{}',
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

alter table public.user_profiles enable row level security;

create policy "user_profiles_select_own" on public.user_profiles for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "user_profiles_insert_own" on public.user_profiles for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "user_profiles_update_own" on public.user_profiles for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

-- owner_id is left out of the column grants: the database sets it, never the client.
grant select on public.user_profiles to authenticated;
grant insert (gender, interests, current_era, xp, unlocked_node_ids, badges),
      update (gender, interests, current_era, xp, unlocked_node_ids, badges)
  on public.user_profiles to authenticated;
