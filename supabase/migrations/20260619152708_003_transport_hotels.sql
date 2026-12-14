-- Transport Routes with precise costs
CREATE TABLE transport_routes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  origin TEXT NOT NULL,
  destination TEXT NOT NULL,
  transport_type TEXT NOT NULL,
  icon TEXT DEFAULT '🚌',
  duration_minutes INT NOT NULL,
  cost_min INT NOT NULL,
  cost_max INT NOT NULL,
  currency TEXT DEFAULT '₹',
  notes TEXT,
  booking_url TEXT,
  operating_hours TEXT,
  frequency TEXT,
  is_popular BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Hotels for all cities
CREATE TABLE hotels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id UUID REFERENCES cities(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  icon TEXT DEFAULT '🏨',
  rating DECIMAL(3, 2) DEFAULT 4.0,
  price_per_night_min INT NOT NULL,
  price_per_night_max INT NOT NULL,
  currency TEXT DEFAULT '₹',
  address TEXT NOT NULL,
  phone TEXT,
  website_url TEXT,
  google_maps_url TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  amenities TEXT[],
  check_in_time TEXT DEFAULT '12:00 PM',
  check_out_time TEXT DEFAULT '11:00 AM',
  description TEXT,
  is_student_friendly BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE transport_routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE hotels ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "public_read_routes" ON transport_routes FOR SELECT USING (true);
CREATE POLICY "public_read_hotels" ON hotels FOR SELECT USING (true);

-- Insert Transport Routes
INSERT INTO transport_routes (origin, destination, transport_type, icon, duration_minutes, cost_min, cost_max, notes, operating_hours, frequency) VALUES
-- Mangalore Routes
('Mangalore', 'Udupi', 'KSRTC Express Bus', '🚍', 60, 55, 80, 'Comfortable AC buses, frequent service', '5:00 AM - 10:00 PM', 'Every 30 min'),
('Mangalore', 'Udupi', 'Private Bus', '🚌', 50, 45, 70, 'Faster non-AC option', '5:30 AM - 9:30 PM', 'Every 20 min'),
('Mangalore', 'Udupi', 'Auto Rickshaw', '🛺', 55, 800, 1200, 'Negotiate fare, good for 3-4 people sharing', '24 Hours', 'On demand'),
('Mangalore', 'Udupi', 'Cab (Uber/Ola)', '🚗', 50, 1000, 1500, 'AC cabs, book via app', '24 Hours', 'On demand'),

('Mangalore', 'Moodbidri', 'KSRTC Bus', '🚍', 45, 40, 60, 'Regular service via Karkala road', '6:00 AM - 9:00 PM', 'Every 45 min'),
('Mangalore', 'Moodbidri', 'Private Bus', '🚌', 40, 35, 50, 'Local buses from Statebank stand', '5:30 AM - 8:30 PM', 'Every 30 min'),
('Mangalore', 'Moodbidri', 'Cab', '🚗', 40, 600, 900, 'Convenient for families', '24 Hours', 'On demand'),

('Mangalore', 'Karkala', 'KSRTC Bus', '🚍', 60, 50, 75, 'Scenic route via Western Ghats foothills', '6:00 AM - 8:00 PM', 'Every hour'),
('Mangalore', 'Karkala', 'Private Bus', '🚌', 55, 45, 65, 'Direct buses available', '5:30 AM - 7:30 PM', 'Every 45 min'),
('Mangalore', 'Karkala', 'Cab', '🚗', 50, 800, 1200, 'Best for comfort and scenic stops', '24 Hours', 'On demand'),

-- Udupi Routes
('Udupi', 'Malpe Beach', 'Local Bus', '🚍', 20, 15, 20, 'Frequent service from Udupi bus stand', '6:00 AM - 8:00 PM', 'Every 15 min'),
('Udupi', 'Malpe Beach', 'Auto Rickshaw', '🛺', 15, 80, 150, 'Quick option, negotiate fare', '24 Hours', 'On demand'),
('Udupi', 'Malpe Beach', 'Cab', '🚗', 12, 200, 350, 'AC cabs available', '24 Hours', 'On demand'),

('Udupi', 'St. Marys Island', 'Ferry', '⛴️', 30, 300, 400, 'From Malpe harbor, includes return', '9:00 AM - 5:00 PM', 'Seasonal'),

('Udupi', 'Moodbidri', 'Bus', '🚍', 45, 40, 60, 'Via Karkala route', '6:00 AM - 7:00 PM', 'Every hour'),
('Udupi', 'Karkala', 'Bus', '🚍', 35, 35, 50, 'Short route, scenic', '6:00 AM - 7:00 PM', 'Every 45 min'),

-- Moodbidri Routes
('Moodbidri', 'Karkala', 'Bus', '🚍', 25, 25, 35, 'Short distance, frequent', '6:00 AM - 7:30 PM', 'Every 30 min'),
('Moodbidri', 'Karkala', 'Auto', '🛺', 20, 200, 350, 'Share autos available', '24 Hours', 'On demand'),

-- Within City - Mangalore
('Mangalore Central', 'Hampankatta', 'Auto', '🛺', 10, 30, 50, 'Short city ride', '24 Hours', 'On demand'),
('Hampankatta', 'Panambur Beach', 'Bus', '🚍', 25, 15, 25, 'Direct city bus', '6:00 AM - 8:00 PM', 'Every 20 min'),
('Mangalore', 'Mangalore Airport', 'Cab', '🚗', 25, 400, 600, 'Prepaid cabs at airport', '24 Hours', 'On demand'),
('Mangalore', 'Surathkal Beach', 'Bus', '🚍', 30, 20, 30, 'Via NH66 coastal route', '6:00 AM - 8:00 PM', 'Every 30 min');

-- Insert Hotels
INSERT INTO hotels (city_id, name, type, icon, rating, price_per_night_min, price_per_night_max, address, phone, check_in_time, check_out_time, amenities, description, is_student_friendly) VALUES
-- Mangalore Hotels
((SELECT id FROM cities WHERE name = 'Mangalore'), 'Taj Gateway', 'Luxury', '🏨', 4.5, 5000, 9000, 'Mangalore', '+91 824 245 6789', '2:00 PM', '12:00 PM', '{"Pool", "Spa", "Restaurant", "WiFi", "Gym", "Parking"}', 'Premium 5-star hotel with sea view rooms and world-class amenities', false),
((SELECT id FROM cities WHERE name = 'Mangalore'), 'Hotel Deepa Comforts', 'Mid-Range', '🏨', 4.2, 2200, 3500, 'Bunts Hostel Road, Mangalore', '+91 824 242 5566', '12:00 PM', '11:00 AM', '{"Restaurant", "WiFi", "AC", "Room Service"}', 'Comfortable mid-range hotel in the heart of the city', true),
((SELECT id FROM cities WHERE name = 'Mangalore'), 'Hotel Srinivas', 'Budget', '🏨', 4.0, 1200, 2000, 'KS Rao Road, Mangalore', '+91 824 242 2233', '12:00 PM', '11:00 AM', '{"WiFi", "AC", "Parking"}', 'Clean budget hotel near railway station', true),
((SELECT id FROM cities WHERE name = 'Mangalore'), 'Zostel Mangalore', 'Hostel', '🛏️', 4.3, 500, 900, 'Light House Hill Road, Mangalore', NULL, '1:00 PM', '11:00 AM', '{"WiFi", "AC", "Common Area", "Kitchen", "Lockers"}', 'Backpacker hostel with dorms and private rooms', true),
((SELECT id FROM cities WHERE name = 'Mangalore'), 'Ocean Pearl', 'Boutique', '🏨', 4.4, 3500, 5500, 'Nanthoor Junction, Mangalore', '+91 824 245 1122', '2:00 PM', '12:00 PM', '{"Pool", "Restaurant", "Spa", "WiFi"}', 'Boutique hotel with modern amenities', false),

-- Udupi Hotels
((SELECT id FROM cities WHERE name = 'Udupi'), 'Udupi Sri Krishna Temple Guest House', 'Pilgrim', '🛕', 4.0, 300, 600, 'Car Street, Udupi', NULL, '12:00 PM', '10:00 AM', '{"Basic Amenities", "Vegetarian Food"}', 'Simple rooms for pilgrims near Krishna Temple', true),
((SELECT id FROM cities WHERE name = 'Udupi'), 'Paradise Lagoon Beach Resort', 'Resort', '🏨', 4.3, 3500, 6000, 'Malpe Beach Road, Udupi', '+91 820 256 3344', '2:00 PM', '11:00 AM', '{"Beach Access", "Pool", "Restaurant", "Water Sports"}', 'Beachfront resort near Malpe', false),
((SELECT id FROM cities WHERE name = 'Udupi'), 'Hotel Kediyoor', 'Mid-Range', '🏨', 4.1, 1800, 2800, 'Kadiyali Road, Udupi', '+91 820 252 1155', '12:00 PM', '11:00 AM', '{"Restaurant", "WiFi", "AC", "Parking"}', 'Well-located hotel in Udupi town', true),
((SELECT id FROM cities WHERE name = 'Udupi'), 'Hotel Sai Suraj', 'Budget', '🏨', 3.9, 800, 1400, 'Near Bus Stand, Udupi', '+91 820 253 0088', '12:00 PM', '11:00 AM', '{"WiFi", "AC"}', 'Budget hotel convenient for travel', true),

-- Moodbidri Hotels
((SELECT id FROM cities WHERE name = 'Moodbidri'), 'Hotel Sanman', 'Mid-Range', '🏨', 4.0, 1500, 2200, 'Main Road, Moodbidri', '+91 8258 236 789', '12:00 PM', '11:00 AM', '{"Restaurant", "WiFi", "AC"}', 'Comfortable hotel in Moodbidri town center', true),
((SELECT id FROM cities WHERE name = 'Moodbidri'), 'Hotel Swadesh', 'Budget', '🏨', 3.8, 700, 1200, 'Near Basadi, Moodbidri', NULL, '12:00 PM', '11:00 AM', '{"WiFi", "AC"}', 'Budget option near Jain temples', true),
((SELECT id FROM cities WHERE name = 'Moodbidri'), 'Dharamshala (Jain Pilgrim Stay)', 'Pilgrim', '🏛️', 3.5, 200, 400, 'Near Saavira Kambada Basadi', NULL, '11:00 AM', '10:00 AM', '{"Basic Amenities", "Simple Food"}', 'Simple rooms for pilgrims visiting Jain temples', true),

-- Karkala Hotels
((SELECT id FROM cities WHERE name = 'Karkala'), 'Hotel Harsha', 'Mid-Range', '🏨', 4.0, 1400, 2000, 'Main Road, Karkala', '+91 8258 230 112', '12:00 PM', '11:00 AM', '{"Restaurant", "WiFi", "AC"}', 'Good hotel in Karkala town', true),
((SELECT id FROM cities WHERE name = 'Karkala'), 'Hotel Kalpana', 'Budget', '🏨', 3.7, 600, 1000, 'Bus Stand Road, Karkala', NULL, '12:00 PM', '11:00 AM', '{"WiFi", "AC"}', 'Budget hotel near bus stand', true),
((SELECT id FROM cities WHERE name = 'Karkala'), 'Pilgrim Guest House', 'Pilgrim', '🛕', 3.5, 250, 500, 'Near Gomateshwara, Karkala', NULL, '11:00 AM', '10:00 AM', '{"Basic Amenities"}', 'Simple rooms for pilgrims visiting Gomateshwara', true);

-- Update Restaurants with opening hours using proper JSON syntax
UPDATE restaurants SET 
  address = CASE name
    WHEN 'Giri Manjas' THEN 'Bunder Road, Near Fish Market, Mangalore'
    WHEN 'Mitra Samaj' THEN 'Car Street, Near Krishna Temple, Udupi'
    WHEN 'Ideal Ice Cream' THEN 'Pabba Road, Hampankatta, Mangalore'
    WHEN 'Hotel Sagar Ratna' THEN 'Main Road, Moodbidri'
    WHEN 'Hotel Prakash' THEN 'Near Gomateshwara Circle, Karkala'
    WHEN 'Machali' THEN 'Mangalore'
    ELSE address
  END,
  opening_hours = '{"weekdays": {"open": "7:00 AM", "close": "10:00 PM"}, "weekends": {"open": "7:00 AM", "close": "10:30 PM"}, "closed": []}'::jsonb,
  google_maps_url = CASE name
    WHEN 'Giri Manjas' THEN 'https://www.google.com/maps/search/Giri+Manjas+Mangalore'
    WHEN 'Mitra Samaj' THEN 'https://www.google.com/maps/search/Mitra+Samaj+Udupi'
    WHEN 'Ideal Ice Cream' THEN 'https://www.google.com/maps/search/Ideal+Ice+Cream+Mangalore'
    WHEN 'Hotel Sagar Ratna' THEN 'https://www.google.com/maps/search/Hotel+Sagar+Ratna+Moodbidri'
    WHEN 'Hotel Prakash' THEN 'https://www.google.com/maps/search/Hotel+Prakash+Karkala'
    ELSE google_maps_url
  END;
