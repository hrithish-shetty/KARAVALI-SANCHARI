-- ============================================================================
-- Migration 006: Restrict Admin Access Strictly to shettyhrithish09@gmail.com
-- ============================================================================

-- 1. Enforce that ONLY shettyhrithish09@gmail.com can ever hold role = 'admin'
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_profiles
    WHERE id = auth.uid()
      AND lower(email) = 'shettyhrithish09@gmail.com'
      AND role = 'admin'
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, anon;

-- 2. Lock email & role integrity on user_profiles (prevent spoofing or escalation)
CREATE OR REPLACE FUNCTION public.enforce_single_admin_email()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.email IS DISTINCT FROM OLD.email THEN
    RAISE EXCEPTION 'Profile email cannot be modified';
  END IF;

  IF lower(COALESCE(NEW.email, '')) = 'shettyhrithish09@gmail.com' THEN
    NEW.role := 'admin';
  ELSE
    NEW.role := 'user';
  END IF;

  IF TG_OP = 'UPDATE' THEN
    NEW.updated_at := NOW();
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_role_escalation ON public.user_profiles;
DROP TRIGGER IF EXISTS trg_enforce_single_admin_email ON public.user_profiles;
CREATE TRIGGER trg_enforce_single_admin_email
  BEFORE INSERT OR UPDATE ON public.user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_single_admin_email();

-- 3. Update handle_new_user() so shettyhrithish09@gmail.com gets admin automatically on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, display_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
    CASE
      WHEN lower(COALESCE(NEW.email, '')) = 'shettyhrithish09@gmail.com' THEN 'admin'
      ELSE 'user'
    END
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM authenticated;

-- 4. Sync existing profiles so only shettyhrithish09@gmail.com is admin
UPDATE public.user_profiles
SET role = CASE
  WHEN lower(COALESCE(email, '')) = 'shettyhrithish09@gmail.com' THEN 'admin'
  ELSE 'user'
END;
