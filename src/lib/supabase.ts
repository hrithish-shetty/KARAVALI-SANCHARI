import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const ADMIN_EMAIL = 'shettyhrithish09@gmail.com';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

if (!isSupabaseConfigured) {
  console.warn(
    'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY environment variables. Add them in your deployment settings.'
  );
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key'
);

export type City = {
  id: string;
  name: string;
  state: string;
  tag: string | null;
  temp: string | null;
  vibe: string | null;
  description: string | null;
  latitude: number | null;
  longitude: number | null;
  image_url: string | null;
};

export type Experience = {
  id: string;
  city_id: string;
  title: string;
  category: string;
  rating: number;
  reviews_count: number;
  price: string | null;
  duration: string | null;
  icon: string;
  description: string | null;
  latitude: number | null;
  longitude: number | null;
  google_maps_url: string | null;
};

export type Restaurant = {
  id: string;
  city_id: string;
  city?: string;
  name: string;
  cuisine: string | null;
  rating: number;
  price_range: string;
  is_local_favorite: boolean;
  icon: string;
  address: string | null;
  phone: string | null;
  google_maps_url: string | null;
  image_url?: string | null;
  description?: string | null;
  opening_hours: {
    weekdays: { open: string; close: string };
    weekends: { open: string; close: string };
    closed: string[];
  } | null;
};

export type TransportOption = {
  id: string;
  name: string;
  type: string;
  icon: string;
  is_available: boolean;
  eta_minutes: number | null;
  price_range: string | null;
  booking_url: string | null;
  phone: string | null;
};

export type Event = {
  id: string;
  city_id: string;
  name: string;
  event_type: string;
  event_date: string | null;
  icon: string;
  description: string | null;
  website_url: string | null;
};

export type SavedTrip = {
  id: string;
  user_id: string | null;
  name: string;
  city: string;
  days: number;
  itinerary: object | null;
  created_at: string;
  updated_at: string;
};

export type TravelBuddy = {
  id: string;
  display_name: string;
  age: number | null;
  from_location: string | null;
  going_to: string | null;
  vibe: string | null;
  match_score: number;
  avatar: string;
};

export type SocialPost = {
  id: string;
  user_id: string | null;
  city: string;
  content: string;
  likes_count: number;
  created_at: string;
};

export type LanguageTip = {
  id: string;
  language: string;
  phrase: string;
  meaning: string;
  icon: string;
  audio_url: string | null;
};

export type StudentDeal = {
  id: string;
  brand: string;
  discount: string | null;
  deal_type: string | null;
  icon: string;
  description: string | null;
  website_url: string | null;
};

export type TransportRoute = {
  id: string;
  origin: string;
  destination: string;
  transport_type: string;
  icon: string;
  duration_minutes: number;
  cost_min: number;
  cost_max: number;
  currency: string;
  notes: string | null;
  booking_url: string | null;
  operating_hours: string | null;
  frequency: string | null;
  is_popular: boolean;
};

export type Hotel = {
  id: string;
  city_id: string;
  city?: string;
  name: string;
  type: string;
  icon: string;
  rating: number;
  price_per_night_min: number;
  price_per_night_max: number;
  currency: string;
  address: string;
  phone: string | null;
  website_url: string | null;
  google_maps_url: string | null;
  image_url?: string | null;
  latitude: number | null;
  longitude: number | null;
  amenities: string[];
  check_in_time: string;
  check_out_time: string;
  description: string | null;
  is_student_friendly: boolean;
};

export type UserRole = 'user' | 'admin';

export type UserProfile = {
  id: string;
  email: string | null;
  display_name: string | null;
  avatar: string;
  is_student: boolean;
  student_verified: boolean;
  role: UserRole;
  preferred_city: string | null;
  travel_interests: string[];
  created_at: string;
  updated_at?: string;
};

export type DestinationCategory = 'Nature' | 'Culture' | 'History';

export type DestinationItem = {
  id: string;
  city_id: string | null;
  city: string;
  name: string;
  description: string | null;
  category: DestinationCategory;
  location: string;
  latitude: number | null;
  longitude: number | null;
  google_maps_url: string | null;
  image_url: string | null;
  online_image_url: string | null;
  opening_hours: string | null;
  entry_fee: string | null;
  created_at?: string;
  updated_at?: string;
};

export type CrowdLevel = 'Low' | 'Moderate' | 'High' | 'Very High';
export type CrowdReportStatus = 'active' | 'flagged' | 'expired' | 'removed';

export type CrowdReport = {
  id: string;
  destination_id: string | null;
  place_name: string;
  city: string;
  user_id: string | null;
  reporter_name: string | null;
  crowd_level: CrowdLevel;
  waiting_time: string | null;
  notes: string | null;
  status: CrowdReportStatus;
  expires_at: string;
  created_at: string;
};

export type TargetType = 'destination' | 'restaurant' | 'hotel';

export type Review = {
  id: string;
  user_id: string;
  author_name: string;
  target_type: TargetType;
  target_id: string;
  target_name: string;
  rating: number;
  comment: string;
  status: 'published' | 'hidden';
  created_at: string;
  updated_at?: string;
};

export type Favorite = {
  id: string;
  user_id: string;
  target_type: TargetType;
  target_id: string;
  target_name: string;
  city: string | null;
  image_url: string | null;
  created_at: string;
};

export async function uploadMediaImage(file: File, folder: string): Promise<string> {
  if (!isSupabaseConfigured) {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read image file'));
      reader.readAsDataURL(file);
    });

    try {
      const res = await fetch('/api/admin-upload-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder, fileName: file.name, dataUrl }),
      });
      if (res.ok) {
        const payload = (await res.json()) as { url?: string };
        if (payload?.url) return payload.url;
      }
    } catch {
      // Fallback to inline DataURL when dev image upload route is unavailable
    }

    return dataUrl;
  }

  const ext = file.name.split('.').pop() || 'jpg';
  const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from('karavali-media').upload(filePath, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (error) {
    throw new Error(error.message);
  }

  const { data } = supabase.storage.from('karavali-media').getPublicUrl(filePath);
  return data.publicUrl;
}
