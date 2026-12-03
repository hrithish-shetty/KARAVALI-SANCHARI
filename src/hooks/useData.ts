import { useState, useEffect } from 'react';
import { supabase, type City, type Experience, type Restaurant, type TransportOption, type TransportRoute, type Hotel, type Event, type TravelBuddy, type SocialPost, type LanguageTip, type StudentDeal, type SavedTrip } from '../lib/supabase';

export function useCities() {
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCities() {
      try {
        const { data, error } = await supabase.from('cities').select('*').order('name');
        if (error) throw error;
        setCities(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load cities');
      } finally {
        setLoading(false);
      }
    }
    fetchCities();
  }, []);

  return { cities, loading, error };
}

export function useExperiences(cityId?: string) {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchExperiences() {
      try {
        let query = supabase.from('experiences').select('*').order('rating', { ascending: false });
        if (cityId) {
          query = query.eq('city_id', cityId);
        }
        const { data, error } = await query;
        if (error) throw error;
        const normalized = (data || []).map((exp) => ({
          ...exp,
          title:
            exp.title === 'Pili Vesha (Tiger Dance) Workshop'
              ? 'Pili Vesha (Tiger Dance)'
              : exp.title,
        }));
        setExperiences(normalized);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load experiences');
      } finally {
        setLoading(false);
      }
    }
    fetchExperiences();
  }, [cityId]);

  return { experiences, loading, error };
}

export function useRestaurants(cityId?: string) {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchRestaurants() {
      try {
        let query = supabase.from('restaurants').select('*').order('rating', { ascending: false });
        if (cityId) {
          query = query.eq('city_id', cityId);
        }
        const { data, error } = await query;
        if (error) throw error;
        setRestaurants(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load restaurants');
      } finally {
        setLoading(false);
      }
    }
    fetchRestaurants();
  }, [cityId]);

  return { restaurants, loading, error };
}

export function useTransportOptions() {
  const [options, setOptions] = useState<TransportOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchOptions() {
      try {
        const { data, error } = await supabase.from('transport_options').select('*').order('name');
        if (error) throw error;
        setOptions(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load transport options');
      } finally {
        setLoading(false);
      }
    }
    fetchOptions();
  }, []);

  return { options, loading, error };
}

export function useEvents(cityId?: string) {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchEvents() {
      try {
        let query = supabase.from('events').select('*').order('event_date');
        if (cityId) {
          query = query.eq('city_id', cityId);
        }
        const { data, error } = await query;
        if (error) throw error;
        setEvents(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load events');
      } finally {
        setLoading(false);
      }
    }
    fetchEvents();
  }, [cityId]);

  return { events, loading, error };
}

export function useTravelBuddies() {
  const [buddies, setBuddies] = useState<TravelBuddy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchBuddies() {
      try {
        const { data, error } = await supabase.from('travel_buddies').select('*').order('match_score', { ascending: false });
        if (error) throw error;
        setBuddies(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load travel buddies');
      } finally {
        setLoading(false);
      }
    }
    fetchBuddies();
  }, []);

  return { buddies, loading, error };
}

export function useSocialPosts() {
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPosts() {
      try {
        const { data, error } = await supabase.from('social_posts').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        setPosts(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load posts');
      } finally {
        setLoading(false);
      }
    }
    fetchPosts();
  }, []);

  return { posts, loading, error };
}

export function useLanguageTips() {
  const [tips, setTips] = useState<LanguageTip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTips() {
      try {
        const { data, error } = await supabase.from('language_tips').select('*').order('language');
        if (error) throw error;
        setTips(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load language tips');
      } finally {
        setLoading(false);
      }
    }
    fetchTips();
  }, []);

  return { tips, loading, error };
}

export function useStudentDeals() {
  const [deals, setDeals] = useState<StudentDeal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDeals() {
      try {
        const { data, error } = await supabase.from('student_deals').select('*').order('brand');
        if (error) throw error;
        setDeals(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load student deals');
      } finally {
        setLoading(false);
      }
    }
    fetchDeals();
  }, []);

  return { deals, loading, error };
}

export function useSavedTrips() {
  const [trips, setTrips] = useState<SavedTrip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrips = async () => {
    try {
      const { data, error } = await supabase.from('saved_trips').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setTrips(data || []);
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load trips');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createTrip = async (trip: Omit<SavedTrip, 'id' | 'created_at' | 'updated_at'>) => {
    const { data, error } = await supabase.from('saved_trips').insert([trip]).select().single();
    if (error) throw error;
    await fetchTrips();
    return data;
  };

  const deleteTrip = async (id: string) => {
    const { error } = await supabase.from('saved_trips').delete().eq('id', id);
    if (error) throw error;
    await fetchTrips();
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  return { trips, loading, error, createTrip, deleteTrip };
}

export function useWeather(_city: string = 'Mangalore') {
  const [weather] = useState({
    temp: 32,
    condition: 'Humid & Sunny',
    humidity: 85,
    wind: '12 km/h',
    forecast: [
      { day: 'Mon', icon: '⛅', high: 33, low: 26 },
      { day: 'Tue', icon: '🌤️', high: 34, low: 27 },
      { day: 'Wed', icon: '🌧️', high: 30, low: 25 },
      { day: 'Thu', icon: '☀️', high: 33, low: 26 },
      { day: 'Fri', icon: '🌤️', high: 32, low: 25 },
    ]
  });

  return { weather };
}

export function useTransportRoutes(origin?: string, destination?: string) {
  const [routes, setRoutes] = useState<TransportRoute[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchRoutes() {
      try {
        let query = supabase.from('transport_routes').select('*').order('origin').order('destination');
        if (origin) {
          query = query.ilike('origin', `%${origin}%`);
        }
        if (destination) {
          query = query.ilike('destination', `%${destination}%`);
        }
        const { data, error } = await query;
        if (error) throw error;
        setRoutes(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load transport routes');
      } finally {
        setLoading(false);
      }
    }
    fetchRoutes();
  }, [origin, destination]);

  return { routes, loading, error };
}

export function useHotels(cityId?: string) {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchHotels() {
      try {
        let query = supabase.from('hotels').select('*').order('price_per_night_min', { ascending: true });
        if (cityId) {
          query = query.eq('city_id', cityId);
        }
        const { data, error } = await query;
        if (error) throw error;
        setHotels(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load hotels');
      } finally {
        setLoading(false);
      }
    }
    fetchHotels();
  }, [cityId]);

  return { hotels, loading, error };
}

export function useCrowdLevels() {
  const [crowds] = useState([
    { place: 'Panambur Beach', level: 85, status: 'Very Busy' },
    { place: 'Kudroli Temple', level: 60, status: 'Moderate' },
    { place: 'City Centre Mall', level: 75, status: 'Busy' },
    { place: 'Pabbas Ice Cream', level: 95, status: 'Packed' },
  ]);

  return { crowds };
}
