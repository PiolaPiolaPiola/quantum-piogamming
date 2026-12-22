---
name: amplify-backend
description: Use when changing the Amplify Gen 3 backend of Quantum Piogamming: migrations, row-level security policies, Postgres functions, auth or the Data API. Load the aws-amplify skill first.
---

# Amplify Gen 3 backend rules

- Load the `aws-amplify` skill before editing `amplify/`. Record the use in `docs/hackathon.md` (requirement 1).
- Schema changes go in a new migration. Never edit a migration that has run.
- Every table enables RLS in its migration, even though it is the default. Write the policy in the same migration. A new table with RLS and no policy denies every row.
- Never write `using (true)` or disable RLS on user data.
- Test every policy as `anon` and as `authenticated`. Do not test only as the service role.
- The client never sends `owner_id`. The database sets it from the authenticated user.
- `record_learning_event` is `volatile`, granted only to `authenticated`, and called with `POST`. Create it in a migration, then reload the Data API schema if it was created outside migrations.
- Validation: keep the rules in `docs/contracts.md` and in the SQL constraints. Any change to one layer changes the other in the same commit (ADR-009).
- Never put a service-role key or any AWS secret in the frontend or the repo. Only public client config goes in the frontend.
- Deploy to the personal sandbox with the Gen 3 local stack first. Do not deploy to production without a checklist item that asks for it.
- After any backend change, update `docs/architecture.md` and `docs/contracts.md` in the same commit.
