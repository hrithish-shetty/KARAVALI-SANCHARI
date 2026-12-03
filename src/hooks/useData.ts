import { useState, useEffect } from 'react';
import {
  supabase,
  isSupabaseConfigured,
  type City,
  type Experience,
  type Restaurant,
  type TransportOption,
  type TransportRoute,
  type Hotel,
  type Event,
  type TravelBuddy,
  type SocialPost,
  type LanguageTip,
  type StudentDeal,
  type SavedTrip,
} from '../lib/supabase';
import {
  FALLBACK_CITIES,
  FALLBACK_EXPERIENCES,
  FALLBACK_RESTAURANTS,
  FALLBACK_TRANSPORT_OPTIONS,
  FALLBACK_TRANSPORT_ROUTES,
  FALLBACK_EVENTS,
  FALLBACK_TRAVEL_BUDDIES,
  FALLBACK_SOCIAL_POSTS,
  FALLBACK_LANGUAGE_TIPS,
  FALLBACK_STUDENT_DEALS,
  FALLBACK_HOTELS,
} from '../data/fallbackData';

async function fetchWithFallback<T>(
  fetcher: () => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
  fallback: T[],
  useFallbackWhenEmpty = true
): Promise<{ data: T[]; error: string | null }> {
  if (!isSupabaseConfigured) {
    return { data: fallback, error: null };
  }

  try {
    const { data, error } = await fetcher();
    if (error) throw new Error(error.message);
    if (!data || (useFallbackWhenEmpty && data.length === 0)) {
      return { data: fallback, error: null };
    }
    return { data, error: null };
  } catch (err) {
    return {
      data: fallback,
      error: err instanceof Error ? err.message : 'Failed to load data',
    };
  }
}

export function useCities() {
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchWithFallback(
      () => supabase.from('cities').select('*').order('name'),
      FALLBACK_CITIES
    ).then((res) => {
      setCities(res.data);
      setError(res.error);
      setLoading(false);
    });
  }, []);

  return { cities, loading, error };
}

export function useExperiences(cityId?: string) {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fallback = cityId
      ? FALLBACK_EXPERIENCES.filter((e) => e.city_id === cityId)
      : FALLBACK_EXPERIENCES;

    fetchWithFallback(
      () => {
        let query = supabase.from('experiences').select('*').order('rating', { ascending: false });
        if (cityId) {
          query = query.eq('city_id', cityId);
        }
        return query;
      },
      fallback
    ).then((res) => {
      const normalized = res.data.map((exp) => ({
        ...exp,
        title:
          exp.title === 'Pili Vesha (Tiger Dance) Workshop'
            ? 'Pili Vesha (Tiger Dance)'
            : exp.title,
      }));
      setExperiences(normalized);
      setError(res.error);
      setLoading(false);
    });
  }, [cityId]);

  return { experiences, loading, error };
}

export function useRestaurants(cityId?: string) {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fallback = cityId
      ? FALLBACK_RESTAURANTS.filter((r) => r.city_id === cityId)
      : FALLBACK_RESTAURANTS;

    fetchWithFallback(
      () => {
        let query = supabase.from('restaurants').select('*').order('rating', { ascending: false });
        if (cityId) {
          query = query.eq('city_id', cityId);
        }
        return query;
      },
      fallback
    ).then((res) => {
      setRestaurants(res.data);
      setError(res.error);
      setLoading(false);
    });
  }, [cityId]);

  return { restaurants, loading, error };
}

export function useTransportOptions() {
  const [options, setOptions] = useState<TransportOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchWithFallback(
      () => supabase.from('transport_options').select('*').order('name'),
      FALLBACK_TRANSPORT_OPTIONS
    ).then((res) => {
      setOptions(res.data);
      setError(res.error);
      setLoading(false);
    });
  }, []);

  return { options, loading, error };
}

export function useEvents(cityId?: string) {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fallback = cityId
      ? FALLBACK_EVENTS.filter((e) => e.city_id === cityId)
      : FALLBACK_EVENTS;

    fetchWithFallback(
      () => {
        let query = supabase.from('events').select('*').order('event_date');
        if (cityId) {
          query = query.eq('city_id', cityId);
        }
        return query;
      },
      fallback
    ).then((res) => {
      setEvents(res.data);
      setError(res.error);
      setLoading(false);
    });
  }, [cityId]);

  return { events, loading, error };
}

export function useTravelBuddies() {
  const [buddies, setBuddies] = useState<TravelBuddy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchWithFallback(
      () => supabase.from('travel_buddies').select('*').order('match_score', { ascending: false }),
      FALLBACK_TRAVEL_BUDDIES
    ).then((res) => {
      setBuddies(res.data);
      setError(res.error);
      setLoading(false);
    });
  }, []);

  return { buddies, loading, error };
}

export function useSocialPosts() {
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchWithFallback(
      () => supabase.from('social_posts').select('*').order('created_at', { ascending: false }),
      FALLBACK_SOCIAL_POSTS
    ).then((res) => {
      setPosts(res.data);
      setError(res.error);
      setLoading(false);
    });
  }, []);

  return { posts, loading, error };
}

export function useLanguageTips() {
  const [tips, setTips] = useState<LanguageTip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchWithFallback(
      () => supabase.from('language_tips').select('*').order('language'),
      FALLBACK_LANGUAGE_TIPS
    ).then((res) => {
      setTips(res.data);
      setError(res.error);
      setLoading(false);
    });
  }, []);

  return { tips, loading, error };
}

export function useStudentDeals() {
  const [deals, setDeals] = useState<StudentDeal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchWithFallback(
      () => supabase.from('student_deals').select('*').order('brand'),
      FALLBACK_STUDENT_DEALS
    ).then((res) => {
      setDeals(res.data);
      setError(res.error);
      setLoading(false);
    });
  }, []);

  return { deals, loading, error };
}

export function useSavedTrips() {
  const [trips, setTrips] = useState<SavedTrip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrips = async () => {
    if (!isSupabaseConfigured) {
      setTrips([]);
      setLoading(false);
      return [];
    }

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
    if (!isSupabaseConfigured) {
      const localTrip: SavedTrip = {
        ...trip,
        id: `local-${Date.now()}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      setTrips((prev) => [localTrip, ...prev]);
      return localTrip;
    }
    const { data, error } = await supabase.from('saved_trips').insert([trip]).select().single();
    if (error) throw error;
    await fetchTrips();
    return data;
  };

  const deleteTrip = async (id: string) => {
    if (!isSupabaseConfigured) {
      setTrips((prev) => prev.filter((t) => t.id !== id));
      return;
    }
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
    ],
  });

  return { weather };
}

export function useTransportRoutes(origin?: string, destination?: string) {
  const [routes, setRoutes] = useState<TransportRoute[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fallback = FALLBACK_TRANSPORT_ROUTES.filter((r) => {
      const matchOrigin = !origin || r.origin.toLowerCase().includes(origin.toLowerCase());
      const matchDest = !destination || r.destination.toLowerCase().includes(destination.toLowerCase());
      return matchOrigin && matchDest;
    });

    fetchWithFallback(
      () => {
        let query = supabase.from('transport_routes').select('*').order('origin').order('destination');
        if (origin) {
          query = query.ilike('origin', `%${origin}%`);
        }
        if (destination) {
          query = query.ilike('destination', `%${destination}%`);
        }
        return query;
      },
      fallback,
      !origin && !destination
    ).then((res) => {
      setRoutes(res.data);
      setError(res.error);
      setLoading(false);
    });
  }, [origin, destination]);

  return { routes, loading, error };
}

export function useHotels(cityId?: string) {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fallback = cityId
      ? FALLBACK_HOTELS.filter((h) => h.city_id === cityId)
      : FALLBACK_HOTELS;

    fetchWithFallback(
      () => {
        let query = supabase.from('hotels').select('*').order('price_per_night_min', { ascending: true });
        if (cityId) {
          query = query.eq('city_id', cityId);
        }
        return query;
      },
      fallback
    ).then((res) => {
      setHotels(res.data);
      setError(res.error);
      setLoading(false);
    });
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
