-- Cities table
CREATE TABLE cities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'Karnataka',
  tag TEXT,
  temp TEXT,
  vibe TEXT,
  description TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Experiences table
CREATE TABLE experiences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id UUID REFERENCES cities(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  rating DECIMAL(3, 2) DEFAULT 4.5,
  reviews_count INT DEFAULT 0,
  price TEXT,
  duration TEXT,
  icon TEXT DEFAULT '📍',
  description TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  google_maps_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Restaurants table
CREATE TABLE restaurants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id UUID REFERENCES cities(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  cuisine TEXT,
  rating DECIMAL(3, 2) DEFAULT 4.5,
  price_range TEXT DEFAULT '₹',
  is_local_favorite BOOLEAN DEFAULT TRUE,
  icon TEXT DEFAULT '🍽️',
  address TEXT,
  phone TEXT,
  google_maps_url TEXT,
  opening_hours JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Transport options table
CREATE TABLE transport_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  icon TEXT DEFAULT '🚌',
  is_available BOOLEAN DEFAULT TRUE,
  eta_minutes INT,
  price_range TEXT,
  booking_url TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Events table
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id UUID REFERENCES cities(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  event_type TEXT NOT NULL,
  event_date TEXT,
  icon TEXT DEFAULT '🎭',
  description TEXT,
  website_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Saved trips table (user itineraries)
CREATE TABLE saved_trips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  days INT DEFAULT 1,
  itinerary JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User profiles table
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE,
  display_name TEXT,
  avatar TEXT DEFAULT '👤',
  is_student BOOLEAN DEFAULT FALSE,
  student_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Travel buddies matching
CREATE TABLE travel_buddies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  age INT,
  from_location TEXT,
  going_to TEXT,
  vibe TEXT,
  match_score INT DEFAULT 0,
  avatar TEXT DEFAULT '👤',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Social posts
CREATE TABLE social_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  city TEXT NOT NULL,
  content TEXT NOT NULL,
  likes_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Language tips
CREATE TABLE language_tips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  language TEXT NOT NULL,
  phrase TEXT NOT NULL,
  meaning TEXT NOT NULL,
  icon TEXT DEFAULT '🗣️',
  audio_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Student deals
CREATE TABLE student_deals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand TEXT NOT NULL,
  discount TEXT,
  deal_type TEXT,
  icon TEXT DEFAULT '🎓',
  description TEXT,
  website_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE transport_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE travel_buddies ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE language_tips ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_deals ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Allow public read for most tables
CREATE POLICY "public_read_cities" ON cities FOR SELECT USING (true);
CREATE POLICY "public_read_experiences" ON experiences FOR SELECT USING (true);
CREATE POLICY "public_read_restaurants" ON restaurants FOR SELECT USING (true);
CREATE POLICY "public_read_transport" ON transport_options FOR SELECT USING (true);
CREATE POLICY "public_read_events" ON events FOR SELECT USING (true);
CREATE POLICY "public_read_language" ON language_tips FOR SELECT USING (true);
CREATE POLICY "public_read_student_deals" ON student_deals FOR SELECT USING (true);

-- User-specific policies
CREATE POLICY "user_read_own_trips" ON saved_trips FOR SELECT USING (true);
CREATE POLICY "user_insert_trips" ON saved_trips FOR INSERT WITH CHECK (true);
CREATE POLICY "user_update_trips" ON saved_trips FOR UPDATE USING (true);
CREATE POLICY "user_delete_trips" ON saved_trips FOR DELETE USING (true);

CREATE POLICY "public_read_profiles" ON user_profiles FOR SELECT USING (true);
CREATE POLICY "public_insert_profiles" ON user_profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "user_update_profile" ON user_profiles FOR UPDATE USING (true);

CREATE POLICY "public_read_buddies" ON travel_buddies FOR SELECT USING (true);
CREATE POLICY "public_insert_buddies" ON travel_buddies FOR INSERT WITH CHECK (true);

CREATE POLICY "public_read_posts" ON social_posts FOR SELECT USING (true);
CREATE POLICY "public_insert_posts" ON social_posts FOR INSERT WITH CHECK (true);

-- Insert cities data
INSERT INTO cities (name, tag, temp, vibe, description, latitude, longitude) VALUES
('Mangalore', 'Port City', '32°C', 'Coastal & Lively', 'Major port city known for beaches, temples, and seafood', 12.9141, 74.8560),
('Udupi', 'Temple Town', '31°C', 'Spiritual & Serene', 'Famous for Krishna Temple and Udupi cuisine', 13.3409, 74.7560),
('Moodbidri', 'Jain Heritage', '30°C', 'Historic & Scholarly', 'Known as Jain Kashi with ancient basadis', 13.0982, 74.9936),
('Karkala', 'Monolithic Marvel', '30°C', 'Ancient & Calm', 'Home to the 42-foot Gomateshwara statue', 13.2096, 74.9936);

-- Insert experiences
INSERT INTO experiences (city_id, title, category, rating, reviews_count, price, duration, icon, description, latitude, longitude, google_maps_url) VALUES
((SELECT id FROM cities WHERE name = 'Mangalore'), 'Panambur Beach Sunset & Surfing', 'Adventure', 4.8, 312, '₹800', '3h', '🏄', 'Experience beautiful sunsets and try surfing at Panambur Beach', 12.9037, 74.8400, 'https://www.google.com/maps/place/Panambur+Beach'),
((SELECT id FROM cities WHERE name = 'Udupi'), 'Krishna Mutt Darshan', 'Spiritual', 4.9, 507, 'Free', '1.5h', '🪔', 'Visit the famous Krishna Temple and experience the spiritual atmosphere', 13.3410, 74.7551, 'https://www.google.com/maps/place/Udupi+Krishna+Temple'),
((SELECT id FROM cities WHERE name = 'Moodbidri'), 'Saavira Kambada Basadi Walk', 'History', 4.7, 228, '₹50', '2h', '🏛️', 'Explore the thousand-pillared Jain temple with intricate carvings', 13.0982, 74.9936, 'https://www.google.com/maps/place/Saavira+Kambada+Basadi'),
((SELECT id FROM cities WHERE name = 'Karkala'), 'Gomateshwara Hill Climb', 'Nature', 4.9, 189, 'Free', '1.5h', '⛰️', 'Climb to see the 42-foot monolithic Bahubali statue', 13.2096, 74.9836, 'https://www.google.com/maps/place/Gomateshwara+Statue'),
((SELECT id FROM cities WHERE name = 'Mangalore'), 'Pili Vesha (Tiger Dance) Workshop', 'Culture', 4.8, 145, '₹500', '3h', '🐅', 'Learn the traditional Tiger Dance performed during Dasara', 12.9141, 74.8560, 'https://www.google.com/maps/place/Mangalore'),
((SELECT id FROM cities WHERE name = 'Udupi'), 'Malpe to St. Marys Island Ferry', 'Adventure', 4.6, 421, '₹400', '4h', '⛴️', 'Take a boat ride to the stunning basalt rock formations', 13.3556, 74.7133, 'https://www.google.com/maps/place/St+Marys+Island');

-- Insert restaurants
INSERT INTO restaurants (city_id, name, cuisine, rating, price_range, is_local_favorite, icon, address, google_maps_url) VALUES
((SELECT id FROM cities WHERE name = 'Mangalore'), 'Giri Manjas', 'Coastal Seafood', 4.8, '₹₹', TRUE, '🐟', 'Mangalore', 'https://www.google.com/maps/place/Giri+Manja'),
((SELECT id FROM cities WHERE name = 'Udupi'), 'Mitra Samaj', 'Udupi Breakfast', 4.9, '₹', TRUE, '🥞', 'Udupi', 'https://www.google.com/maps/place/Mitra+Samaj'),
((SELECT id FROM cities WHERE name = 'Mangalore'), 'Ideal Ice Cream', 'Gadbad Ice Cream', 4.9, '₹₹', TRUE, '🍨', 'Mangalore', 'https://www.google.com/maps/place/Ideal+Ice+Cream'),
((SELECT id FROM cities WHERE name = 'Moodbidri'), 'Hotel Sagar Ratna', 'South Indian Thali', 4.5, '₹', TRUE, '🍛', 'Moodbidri', 'https://www.google.com/maps/place/Moodbidri'),
((SELECT id FROM cities WHERE name = 'Karkala'), 'Hotel Prakash', 'Goli Baje & Snacks', 4.7, '₹', TRUE, '🧆', 'Karkala', 'https://www.google.com/maps/place/Karkala'),
((SELECT id FROM cities WHERE name = 'Mangalore'), 'Machali', 'Fish Thali', 4.8, '₹₹', TRUE, '🍤', 'Mangalore', 'https://www.google.com/maps/place/Machali+Restaurant');

-- Insert transport options
INSERT INTO transport_options (name, type, icon, is_available, eta_minutes, price_range, booking_url) VALUES
('Private City Bus', 'Local Bus', '🚌', TRUE, 5, '₹10–25', NULL),
('Auto Rickshaw', 'Local', '🛺', TRUE, 2, '₹30+', NULL),
('KSRTC Express', 'Intercity', '🚍', TRUE, 15, '₹50–100', 'https://www.ksrtc.in'),
('Rapido', 'Bike Taxi', '🏍️', TRUE, 4, '₹40–80', 'https://rapido.bike'),
('Uber / Ola', 'Cabs', '🚗', TRUE, 8, '₹150–300', 'https://www.uber.com'),
('Malpe Ferry', 'Water', '⛴️', TRUE, 30, '₹400', NULL);

-- Insert events
INSERT INTO events (city_id, name, event_type, event_date, icon, description) VALUES
((SELECT id FROM cities WHERE name = 'Mangalore'), 'Mangaluru Dasara', 'Cultural', 'October', '🐅', 'Grand Dasara procession with famous Pili Vesha (Tiger Dance) troupes'),
((SELECT id FROM cities WHERE name = 'Udupi'), 'Paryaya Mahotsava', 'Spiritual', 'January (Even Years)', '🛕', 'Biennial festival when temple administration changes hands between seers'),
((SELECT id FROM cities WHERE name = 'Moodbidri'), 'Alvas Virasat', 'Art & Culture', 'January', '🎭', 'Cultural festival celebrating art, music, and heritage'),
((SELECT id FROM cities WHERE name = 'Karkala'), 'Mahamastakabhisheka', 'Traditional', 'Every 12 Years', '🗿', 'Sacred anointing ceremony of the Gomateshwara statue'),
((SELECT id FROM cities WHERE name = 'Mangalore'), 'Kambala Buffalo Race', 'Traditional', 'November–March', '🐃', 'Traditional buffalo racing in muddy tracks'),
((SELECT id FROM cities WHERE name = 'Udupi'), 'Krishna Janmashtami', 'Spiritual', 'August/September', '🪔', 'Grand celebration of Lord Krishna birthday');

-- Insert language tips
INSERT INTO language_tips (language, phrase, meaning, icon) VALUES
('Tulu', 'Encha ullar?', 'How are you?', '👋'),
('Kannada', 'Oota aitha?', 'Have you had food?', '🍛'),
('Konkani', 'Kashi assa?', 'How are you?', '🤝'),
('Beary', 'Nallatha?', 'Are you well?', '✨');

-- Insert student deals
INSERT INTO student_deals (brand, discount, deal_type, icon, description) VALUES
('Sugama Travels', '10% off', 'Bus Travel', '🚌', 'Discount on intercity bus tickets'),
('Local Hostels', '₹200 off', 'Stay', '🏨', 'Budget accommodation discount'),
('KSRTC', 'Student Pass', 'State Transport', '🚍', 'Unlimited travel with student ID'),
('BookMyShow', '15% off', 'Cinemas', '🎟️', 'Movie ticket discount for students');

-- Insert sample travel buddies
INSERT INTO travel_buddies (display_name, age, from_location, going_to, vibe, match_score, avatar) VALUES
('Aisha S.', 21, 'Bangalore', 'Udupi', 'Temple Run', 94, '🧡'),
('Rahul V.', 22, 'Mysore', 'Moodbidri', 'History Buff', 87, '💚'),
('Priya K.', 20, 'Pune', 'Mangalore', 'Foodie & Beaches', 91, '💜'),
('Liam H.', 24, 'UK', 'Karkala', 'Solo Backpacker', 83, '💛');

-- Insert sample social posts
INSERT INTO social_posts (city, content, likes_count) VALUES
('Udupi', 'The Krishna Mutt vibe early morning is unmatched. Sat there for an hour, pure peace 🪔', 142),
('Karkala', 'Climbed up to see the Gomateshwara statue at sunset. The panoramic views of the Western Ghats are incredible! 🌅', 98),
('Mangalore', 'Had the Gadbad ice cream at Ideal Ice Cream. Totally lives up to the hype! 🍨', 231);
