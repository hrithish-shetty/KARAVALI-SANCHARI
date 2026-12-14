-- ============================================================================
-- Migration 005: Complete Backend Modules for Karavali Sanchari
-- Adds:
--   1. user_profiles roles (user/admin), preferences, role-escalation guard & helper
--   2. destinations table (dynamic Explore page) + seed data
--   3. image_url & description enhancements on restaurants/hotels + seed sync
--   4. crowd_reports table (expiry, moderation, Supabase Realtime)
--   5. reviews table (destinations, restaurants, hotels)
--   6. favorites table (user bookmarks)
--   7. Admin CRUD RLS policies across content tables
--   8. Storage bucket (karavali-media) for uploaded images
-- ============================================================================

-- ── 1. User Profiles: Role, Preferences & Security Helper ─────────────────────
ALTER TABLE public.user_profiles
  ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'user',
  ADD COLUMN IF NOT EXISTS preferred_city TEXT,
  ADD COLUMN IF NOT EXISTS travel_interests TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'user_profiles_role_check'
      AND conrelid = 'public.user_profiles'::regclass
  ) THEN
    ALTER TABLE public.user_profiles
      ADD CONSTRAINT user_profiles_role_check CHECK (role IN ('user', 'admin'));
  END IF;
END $$;

-- Helper to check whether the current authenticated user is an admin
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
      AND role = 'admin'
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, anon;

-- Prevent non-admin users from escalating their own role
CREATE OR REPLACE FUNCTION public.prevent_role_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only admins can change user roles';
  END IF;
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_role_escalation ON public.user_profiles;
CREATE TRIGGER trg_prevent_role_escalation
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_role_escalation();

DROP POLICY IF EXISTS "admins_read_all_profiles" ON public.user_profiles;
CREATE POLICY "admins_read_all_profiles" ON public.user_profiles
  FOR SELECT TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "admins_update_all_profiles" ON public.user_profiles;
CREATE POLICY "admins_update_all_profiles" ON public.user_profiles
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ── 2. Destinations Table ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.destinations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id UUID REFERENCES public.cities(id) ON DELETE SET NULL,
  city TEXT NOT NULL,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  category TEXT NOT NULL CHECK (category IN ('Nature', 'Culture', 'History')),
  location TEXT NOT NULL,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  google_maps_url TEXT,
  image_url TEXT,
  online_image_url TEXT,
  opening_hours TEXT DEFAULT '6:00 AM - 6:00 PM',
  entry_fee TEXT DEFAULT 'Free',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.destinations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_destinations" ON public.destinations;
CREATE POLICY "public_read_destinations" ON public.destinations
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "admins_insert_destinations" ON public.destinations;
CREATE POLICY "admins_insert_destinations" ON public.destinations
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admins_update_destinations" ON public.destinations;
CREATE POLICY "admins_update_destinations" ON public.destinations
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admins_delete_destinations" ON public.destinations;
CREATE POLICY "admins_delete_destinations" ON public.destinations
  FOR DELETE TO authenticated
  USING (public.is_admin());

-- Seed Destinations (matching existing exploreData.ts)
INSERT INTO public.destinations (city_id, city, name, description, category, location, image_url, online_image_url, opening_hours, entry_fee)
VALUES
  ((SELECT id FROM public.cities WHERE name = 'Mangalore'), 'Mangalore', 'Panambur Beach', 'Golden sands and beautiful sunsets of the Arabian Sea.', 'Nature', 'Mangalore', '/images/explore/panambur-beach.jpg', '', 'Open 24 Hours', 'Free'),
  ((SELECT id FROM public.cities WHERE name = 'Mangalore'), 'Mangalore', 'Surfing at Sasihithlu & Mulki', 'Known as India''s surfing hub, attracting beginners and experienced surfers.', 'Nature', 'Mulki', '/images/explore/sasihithlu-surfing.jpg', 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=900', '6:00 AM - 6:00 PM', 'Varies by session'),
  ((SELECT id FROM public.cities WHERE name = 'Udupi'), 'Udupi', 'Mangrove & Backwater Kayaking', 'Explore calm palm-fringed waters near Kemmannu and Shambhavi backwaters.', 'Nature', 'Udupi / Mulki', '/images/explore/backwater-kayaking.webp', 'https://images.unsplash.com/photo-1472745942893-4b9f730c7668?w=900', '6:30 AM - 5:30 PM', '₹500 - ₹1,200'),
  ((SELECT id FROM public.cities WHERE name = 'Moodbidri'), 'Moodbidri', 'Konajekallu', 'A monolithic rock peak with scenic trekking trails and panoramic views.', 'Nature', 'Moodbidri', '/images/explore/konajekallu.jpg', 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900', '6:00 AM - 6:00 PM', 'Free'),
  ((SELECT id FROM public.cities WHERE name = 'Udupi'), 'Udupi', 'Island Hopping & Sea Walks at Malpe', 'Explore St. Mary''s Island and its remarkable hexagonal basalt formations.', 'Nature', 'Malpe', '/images/explore/malpe-island.jpg', 'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=900', '9:00 AM - 5:00 PM', '₹300 - ₹400 (Ferry)'),
  ((SELECT id FROM public.cities WHERE name = 'Udupi'), 'Udupi', 'Eco-Beach Lounging at Padubidri', 'A Blue Flag beach with clean sands and beautiful sunset walkways.', 'Nature', 'Padubidri', '/images/explore/padubidri-beach.jpg', 'https://images.unsplash.com/photo-1473116763249-2faaef81ccda?w=900', '6:00 AM - 7:00 PM', '₹20'),
  ((SELECT id FROM public.cities WHERE name = 'Udupi'), 'Udupi', 'Kapu Beach & Lighthouse', 'A scenic beach featuring a historic lighthouse and coastal views.', 'Nature', 'Udupi', '/images/explore/kapu-lighthouse.jpg', 'https://images.unsplash.com/photo-1498307833015-e7b400441eb8?w=900', '4:00 PM - 6:00 PM (Lighthouse)', '₹10'),
  ((SELECT id FROM public.cities WHERE name = 'Karkala'), 'Karkala', 'Parpale Mountain (Sunset Point)', 'A scenic hill near Attur offering views of Karkala and beautiful sunsets.', 'Nature', 'Nitte Parapady', '/images/explore/parpale-mountain.jpg', 'https://images.unsplash.com/photo-1472396961693-142e6e269027?w=900', '6:00 AM - 6:30 PM', 'Free'),
  ((SELECT id FROM public.cities WHERE name = 'Karkala'), 'Karkala', 'Parapaadi Arbi Falls', 'A seasonal waterfall tucked away between Karkala and Nitte.', 'Nature', 'Nitte Parapady', '/images/explore/parapaadi-falls.jpg', 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=900', '7:00 AM - 5:30 PM', 'Free'),
  (NULL, 'All', 'Yakshagana', 'Traditional theatre with colourful costumes, music and mythological stories.', 'Culture', 'Coastal Karnataka', '/images/explore/yakshagana.jpg', 'https://images.unsplash.com/photo-1503095396549-807759245b35?w=900', 'Seasonal (Nov - May Nights)', 'Varies'),
  ((SELECT id FROM public.cities WHERE name = 'Mangalore'), 'Mangalore', 'Pili Vesha (Tiger Dance)', 'A famous folk performance associated with Dasara celebrations.', 'Culture', 'Mangalore', '/images/explore/pili-vesha.jpg', 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=900', 'Festival Season (Oct)', 'Free'),
  ((SELECT id FROM public.cities WHERE name = 'Mangalore'), 'Mangalore', 'Kambala Buffalo Race', 'Traditional buffalo racing through muddy paddy fields.', 'Culture', 'Mangalore', '/images/explore/kambala.jpg', 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900', 'Seasonal (Nov - Mar)', 'Free'),
  (NULL, 'All', 'Bhoota Kola', 'A traditional Tulu ritual performance honouring local guardian spirits.', 'Culture', 'Tulunadu', '/images/explore/bhoota-kola.jpg', 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=900', 'Night Ceremonies (Dec - May)', 'Free'),
  ((SELECT id FROM public.cities WHERE name = 'Moodbidri'), 'Moodbidri', 'Saavira Kambada Basadi', 'The famous Thousand Pillar Jain Temple with intricate carvings.', 'History', 'Moodbidri', '/images/explore/saavira-kambada.jpg', 'https://images.unsplash.com/photo-1606293926075-69a00dbfde81?w=900', '7:00 AM - 7:00 PM', 'Free'),
  ((SELECT id FROM public.cities WHERE name = 'Karkala'), 'Karkala', 'Gomateshwara Statue', 'A 42-foot monolithic statue of Bahubali on a hilltop.', 'History', 'Karkala', '/images/explore/gomateshwara.jpg', 'https://images.unsplash.com/photo-1548013146-72479768bada?w=900', '6:30 AM - 7:00 PM', 'Free'),
  ((SELECT id FROM public.cities WHERE name = 'Mangalore'), 'Mangalore', 'Kadri Manjunatha Temple', 'An ancient temple showcasing historic architecture and spiritual heritage.', 'History', 'Mangalore', '/images/explore/kadri-temple.jpg', 'https://images.unsplash.com/photo-1605640840605-14ac1855827b?w=900', '5:30 AM - 1:30 PM, 4:00 PM - 8:30 PM', 'Free'),
  ((SELECT id FROM public.cities WHERE name = 'Mangalore'), 'Mangalore', 'Sultan Bathery', 'An old stone watchtower associated with Tipu Sultan.', 'History', 'Mangalore', '/images/explore/sultan-bathery.jpg', 'https://images.unsplash.com/photo-1518709594023-6eab9bab7b23?w=900', '9:00 AM - 6:00 PM', 'Free'),
  ((SELECT id FROM public.cities WHERE name = 'Moodbidri'), 'Moodbidri', 'Chowter Palace', 'Traditional Tulunadu wooden architecture associated with the Chowta dynasty.', 'History', 'Moodbidri', '/images/explore/chowter-palace.jpg', 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900', '9:30 AM - 5:30 PM', 'Free'),
  ((SELECT id FROM public.cities WHERE name = 'Karkala'), 'Karkala', 'Chaturmukha Basadi', 'A symmetrical granite Jain temple completed in 1586 AD.', 'History', 'Karkala', '/images/explore/chaturmukha-basadi.jpg', 'https://images.unsplash.com/photo-1545126178-862cdb469409?w=900', '7:00 AM - 6:30 PM', 'Free'),
  ((SELECT id FROM public.cities WHERE name = 'Mangalore'), 'Mangalore', 'Milagres Church', 'A historic church with Portuguese colonial architectural influences.', 'History', 'Mangalore', '/images/explore/milagres-church.jpg', 'https://images.unsplash.com/photo-1548625149-720134c8f4e7?w=900', '6:00 AM - 7:30 PM', 'Free'),
  ((SELECT id FROM public.cities WHERE name = 'Udupi'), 'Udupi', 'Hasta Shilpa Heritage Village', 'An open-air museum featuring restored traditional mansions and artefacts.', 'History', 'Manipal', '/images/explore/hasta-shilpa.jpg', 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900', '10:00 AM - 5:00 PM (Closed Mondays)', '₹300')
ON CONFLICT (name) DO NOTHING;

-- ── 3. Restaurants & Hotels Enhancements + Admin Policies ───────────────────
ALTER TABLE public.restaurants
  ADD COLUMN IF NOT EXISTS image_url TEXT,
  ADD COLUMN IF NOT EXISTS description TEXT;

ALTER TABLE public.hotels
  ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Add image URLs to existing hotels
UPDATE public.hotels SET image_url = CASE name
  WHEN 'Taj Gateway' THEN 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=700&auto=format&fit=crop&q=80'
  WHEN 'Hotel Deepa Comforts' THEN 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=700&auto=format&fit=crop&q=80'
  WHEN 'Hotel Srinivas' THEN 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=700&auto=format&fit=crop&q=80'
  WHEN 'Zostel Mangalore' THEN 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=700&auto=format&fit=crop&q=80'
  WHEN 'Ocean Pearl' THEN 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=700&auto=format&fit=crop&q=80'
  WHEN 'Udupi Sri Krishna Temple Guest House' THEN 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=700&auto=format&fit=crop&q=80'
  WHEN 'Paradise Lagoon Beach Resort' THEN 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=700&auto=format&fit=crop&q=80'
  ELSE image_url
END
WHERE image_url IS NULL;

-- Admin CRUD policies for cities, experiences, restaurants, hotels, events
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['cities', 'experiences', 'restaurants', 'hotels', 'events'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS "admins_insert_%1$s" ON public.%1$s', tbl);
    EXECUTE format('CREATE POLICY "admins_insert_%1$s" ON public.%1$s FOR INSERT TO authenticated WITH CHECK (public.is_admin())', tbl);

    EXECUTE format('DROP POLICY IF EXISTS "admins_update_%1$s" ON public.%1$s', tbl);
    EXECUTE format('CREATE POLICY "admins_update_%1$s" ON public.%1$s FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin())', tbl);

    EXECUTE format('DROP POLICY IF EXISTS "admins_delete_%1$s" ON public.%1$s', tbl);
    EXECUTE format('CREATE POLICY "admins_delete_%1$s" ON public.%1$s FOR DELETE TO authenticated USING (public.is_admin())', tbl);
  END LOOP;
END $$;

-- ── 4. Crowd Reports (with expiry & moderation + Realtime) ──────────────────
CREATE TABLE IF NOT EXISTS public.crowd_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  destination_id UUID REFERENCES public.destinations(id) ON DELETE CASCADE,
  place_name TEXT NOT NULL,
  city TEXT NOT NULL,
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
  reporter_name TEXT DEFAULT 'Traveler',
  crowd_level TEXT NOT NULL CHECK (crowd_level IN ('Low', 'Moderate', 'High', 'Very High')),
  waiting_time TEXT DEFAULT 'Not applicable',
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'flagged', 'expired', 'removed')),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '4 hours'),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crowd_reports_destination_created
  ON public.crowd_reports (destination_id, created_at DESC);

ALTER TABLE public.crowd_reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_active_crowd_reports" ON public.crowd_reports;
CREATE POLICY "public_read_active_crowd_reports" ON public.crowd_reports
  FOR SELECT USING (
    (status = 'active' AND expires_at > NOW())
    OR auth.uid() = user_id
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "auth_insert_crowd_reports" ON public.crowd_reports;
CREATE POLICY "auth_insert_crowd_reports" ON public.crowd_reports
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "owner_or_admin_update_crowd_reports" ON public.crowd_reports;
CREATE POLICY "owner_or_admin_update_crowd_reports" ON public.crowd_reports
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "owner_or_admin_delete_crowd_reports" ON public.crowd_reports;
CREATE POLICY "owner_or_admin_delete_crowd_reports" ON public.crowd_reports
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = 'crowd_reports'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.crowd_reports;
    END IF;
  END IF;
END $$;

-- ── 5. Reviews & Ratings ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL DEFAULT 'Traveler',
  target_type TEXT NOT NULL CHECK (target_type IN ('destination', 'restaurant', 'hotel')),
  target_id TEXT NOT NULL,
  target_name TEXT NOT NULL,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'hidden')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reviews_target
  ON public.reviews (target_type, target_id, created_at DESC);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_published_reviews" ON public.reviews;
CREATE POLICY "public_read_published_reviews" ON public.reviews
  FOR SELECT USING (
    status = 'published'
    OR auth.uid() = user_id
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "auth_insert_own_reviews" ON public.reviews;
CREATE POLICY "auth_insert_own_reviews" ON public.reviews
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "owner_or_admin_update_reviews" ON public.reviews;
CREATE POLICY "owner_or_admin_update_reviews" ON public.reviews
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "owner_or_admin_delete_reviews" ON public.reviews;
CREATE POLICY "owner_or_admin_delete_reviews" ON public.reviews
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

-- ── 6. Favorites (Saved Destinations, Restaurants & Stays) ──────────────────
CREATE TABLE IF NOT EXISTS public.favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL CHECK (target_type IN ('destination', 'restaurant', 'hotel')),
  target_id TEXT NOT NULL,
  target_name TEXT NOT NULL,
  city TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, target_type, target_id)
);

CREATE INDEX IF NOT EXISTS idx_favorites_user
  ON public.favorites (user_id, created_at DESC);

ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "users_read_own_favorites" ON public.favorites;
CREATE POLICY "users_read_own_favorites" ON public.favorites
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "users_insert_own_favorites" ON public.favorites;
CREATE POLICY "users_insert_own_favorites" ON public.favorites
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "users_delete_own_favorites" ON public.favorites;
CREATE POLICY "users_delete_own_favorites" ON public.favorites
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- ── 7. Storage Bucket for Uploaded Media ────────────────────────────────────
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'storage' AND table_name = 'buckets') THEN
    INSERT INTO storage.buckets (id, name, public)
    VALUES ('karavali-media', 'karavali-media', true)
    ON CONFLICT (id) DO NOTHING;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'storage' AND table_name = 'objects') THEN
    EXECUTE 'DROP POLICY IF EXISTS "public_read_karavali_media" ON storage.objects';
    EXECUTE 'CREATE POLICY "public_read_karavali_media" ON storage.objects FOR SELECT USING (bucket_id = ''karavali-media'')';

    EXECUTE 'DROP POLICY IF EXISTS "admins_upload_karavali_media" ON storage.objects';
    EXECUTE 'CREATE POLICY "admins_upload_karavali_media" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = ''karavali-media'' AND public.is_admin())';

    EXECUTE 'DROP POLICY IF EXISTS "admins_delete_karavali_media" ON storage.objects';
    EXECUTE 'CREATE POLICY "admins_delete_karavali_media" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = ''karavali-media'' AND public.is_admin())';
  END IF;
END $$;
