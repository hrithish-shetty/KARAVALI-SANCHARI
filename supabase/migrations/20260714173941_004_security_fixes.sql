/*
# Security hardening: function search_path, RLS policy, function execute grants

## Summary

Fixes four security issues identified in the Security Audit:

1. **Function Search Path Mutable** — `public.handle_new_user` had a mutable
   `search_path`, allowing a caller to inject objects into the function's
   resolution path. The function is `SECURITY DEFINER`, so this is a privilege
   escalation risk.
2. **RLS Policy Always True** — `public.user_profiles` had a leftover UPDATE
   policy `user_update_profile` with `USING (true)` and no `WITH CHECK`,
   allowing any authenticated user to update any profile row. This bypassed
   the ownership-scoped `users_update_own_profile` policy.
3. **Public Can Execute SECURITY DEFINER Function** — `handle_new_user()` was
   executable by `anon` via `/rest/v1/rpc/handle_new_user`.
4. **Signed-In Users Can Execute SECURITY DEFINER Function** —
   `handle_new_user()` was executable by `authenticated` via the same RPC
   endpoint.

## Changes

### 1. Fix `handle_new_user` search_path (immutable)

The function already uses a schema-qualified table reference
(`public.user_profiles`) and only built-in functions (`split_part`,
`COALESCE`). Setting `search_path = pg_catalog` locks resolution to the
system catalog so a caller cannot influence object lookup. Built-in functions
resolve from `pg_catalog`; the table reference is explicit.

The function remains `SECURITY DEFINER` intentionally — it is a trigger on
`auth.users` that must insert a profile row regardless of RLS policies on
`user_profiles`.

### 2. Revoke direct EXECUTE on `handle_new_user`

Trigger functions do not require `EXECUTE` privilege to fire — only direct
calls (including via the PostgREST RPC endpoint) are governed by `EXECUTE`
grants. Revoking from `PUBLIC`, `anon`, and `authenticated` prevents the
function from being invoked via `/rest/v1/rpc/handle_new_user` while keeping
the `on_auth_user_created` trigger fully functional.

### 3. Remove always-true UPDATE policy on `user_profiles`

Drop `user_update_profile` (USING true, no WITH CHECK) — a leftover from the
initial schema that bypassed RLS for UPDATE.

### 4. Recreate ownership-scoped UPDATE policy with explicit WITH CHECK

`users_update_own_profile` is recreated with both `USING (auth.uid() = id)`
and `WITH CHECK (auth.uid() = id)` so a user can only update their own profile
row and cannot change the `id` to another user's during the update.

## Security

- `handle_new_user` search_path is now immutable (`pg_catalog`).
- `handle_new_user` no longer executable via RPC by `anon` or
  `authenticated`.
- `user_profiles` UPDATE is now restricted to the owner by both USING and
  WITH CHECK.

## Important notes

1. The `on_auth_user_created` trigger continues to fire on new signups —
   trigger execution is unaffected by `EXECUTE` privilege changes.
2. The leaked-password-protection (HaveIBeenPwned) setting is a GoTrue
   service configuration, not a SQL-level setting, and therefore cannot be
   toggled in this migration. It must be enabled via the Bolt dashboard:
   Database → Authentication → Email → Prevent Leaked Passwords.
*/
-- ── 1. Lock search_path on handle_new_user ────────────────────────────────
ALTER FUNCTION public.handle_new_user() SET search_path = pg_catalog;

-- ── 2. Revoke direct EXECUTE from anon / authenticated / PUBLIC ───────────
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM authenticated;

-- ── 3. Drop always-true UPDATE policy on user_profiles ────────────────────
DROP POLICY IF EXISTS "user_update_profile" ON public.user_profiles;

-- ── 4. Recreate ownership-scoped UPDATE policy with WITH CHECK ────────────
DROP POLICY IF EXISTS "users_update_own_profile" ON public.user_profiles;
CREATE POLICY "users_update_own_profile" ON public.user_profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
