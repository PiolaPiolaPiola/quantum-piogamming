-- STUB of the Amplify Gen 3 auth objects, for tests on plain PostgreSQL only.
-- Real Amplify creates these roles and auth.uid() and fills auth."user" on sign-up. Here the
-- tests choose the caller by setting request.jwt.claim.sub; no JWT or session is involved.
create role anon nologin;
create role authenticated nologin;
create schema auth;
create table auth."user" (id text primary key);
create function auth.uid() returns text language sql stable
  as $$ select nullif(current_setting('request.jwt.claim.sub', true), '') $$;
grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
grant usage on schema public to anon, authenticated;
