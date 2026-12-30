-- S1.6: the Piola intro runs once per user. The flag lives on the profile so it follows the
-- account across devices. Writes stay owner-only through the existing user_profiles policies.
alter table public.user_profiles add column intro_seen boolean not null default false;

-- Insert as well as update, so the first write can create the profile row with an upsert.
grant insert (intro_seen), update (intro_seen) on public.user_profiles to authenticated;
