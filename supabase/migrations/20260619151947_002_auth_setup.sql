-- Enable UUID extension if not exists
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Make user_profiles use auth.users as reference
-- First drop existing policy
DROP POLICY IF EXISTS "public_insert_profiles" ON user_profiles;

-- Create a function to handle new user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, display_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Update policies for authenticated users
CREATE POLICY "users_read_own_profile" ON user_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "users_update_own_profile" ON user_profiles
  FOR UPDATE USING (auth.uid() = id);

-- Update saved_trips to use auth
DROP POLICY IF EXISTS "user_read_own_trips" ON saved_trips;
DROP POLICY IF EXISTS "user_insert_trips" ON saved_trips;
DROP POLICY IF EXISTS "user_update_trips" ON saved_trips;
DROP POLICY IF EXISTS "user_delete_trips" ON saved_trips;

CREATE POLICY "users_read_own_trips" ON saved_trips
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "users_insert_own_trips" ON saved_trips
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "users_update_own_trips" ON saved_trips
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "users_delete_own_trips" ON saved_trips
  FOR DELETE USING (auth.uid() = user_id);

-- Update travel_buddies policies
DROP POLICY IF EXISTS "public_insert_buddies" ON travel_buddies;
CREATE POLICY "users_insert_buddy" ON travel_buddies
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Update social_posts policies  
DROP POLICY IF EXISTS "public_insert_posts" ON social_posts;
CREATE POLICY "users_insert_posts" ON social_posts
  FOR INSERT WITH CHECK (auth.uid() = user_id);
