import { useState, useEffect, useCallback } from 'react';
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
  type DestinationItem,
  type CrowdReport,
  type CrowdLevel,
  type CrowdReportStatus,
  type Review,
  type Favorite,
  type TargetType,
} from '../lib/supabase';
import {
  syncCollectionToCode,
  type CodeSyncResult,
  type SyncableCollection,
} from '../lib/codeSync';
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
  FALLBACK_DESTINATIONS,
  FALLBACK_CROWD_REPORTS,
  FALLBACK_REVIEWS,
} from '../data/fallbackData';

function hashItems<T>(items: T[]): string {
  const str = JSON.stringify(items, (key, value) =>
    key === 'created_at' || key === 'updated_at' || key === 'expires_at' ? undefined : value
  );
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
  }
  return `${str.length}:${(hash >>> 0).toString(36)}`;
}

interface StoredCollection<T> {
  baseHash: string;
  items: T[];
}

function readLocalCollection<T>(key: string, defaultItems: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredCollection<T> | T[];
      const defaultHash = hashItems(defaultItems);
      if (Array.isArray(parsed)) {
        return parsed;
      }
      if (parsed && Array.isArray(parsed.items)) {
        const storedHash = hashItems(parsed.items);
        if (defaultHash === storedHash) {
          return defaultItems;
        }
        if (parsed.baseHash !== defaultHash) {
          localStorage.removeItem(key);
          return defaultItems;
        }
        return parsed.items;
      }
    }
  } catch {
    // ignore invalid JSON
  }
  return defaultItems;
}

function writeLocalCollection<T>(key: string, items: T[], defaultItems: T[]) {
  try {
    const payload: StoredCollection<T> = {
      baseHash: hashItems(defaultItems),
      items,
    };
    localStorage.setItem(key, JSON.stringify(payload));
  } catch {
    // ignore storage quota errors
  }
}

async function maybeSyncToCode<T>(
  syncToCode: boolean,
  collection: SyncableCollection,
  localItems: T[] | null,
  supabaseFetcher: () => PromiseLike<{ data: T[] | null; error: { message: string } | null }>
): Promise<CodeSyncResult | undefined> {
  if (!syncToCode) return undefined;
  if (!isSupabaseConfigured) {
    return syncCollectionToCode(collection, localItems || []);
  }
  const { data, error } = await supabaseFetcher();
  if (error || !data) {
    return {
      synced: false,
      error: error?.message || 'Could not load updated records for code sync.',
    };
  }
  return syncCollectionToCode(collection, data);
}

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

export function useRestaurants(cityId?: string, syncToCode = false) {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRestaurants = useCallback(async () => {
    const localAll = readLocalCollection<Restaurant>('karavali_local_restaurants', FALLBACK_RESTAURANTS);
    const fallback = cityId ? localAll.filter((r) => r.city_id === cityId) : localAll;

    const res = await fetchWithFallback(
      () => {
        let query = supabase.from('restaurants').select('*').order('rating', { ascending: false });
        if (cityId) {
          query = query.eq('city_id', cityId);
        }
        return query;
      },
      fallback
    );
    setRestaurants(res.data);
    setError(res.error);
    setLoading(false);
  }, [cityId]);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  const syncAllRestaurants = (localItems: Restaurant[] | null) =>
    maybeSyncToCode(syncToCode, 'restaurants', localItems, () =>
      supabase.from('restaurants').select('*').order('rating', { ascending: false })
    );

  const createRestaurant = async (item: Omit<Restaurant, 'id'>) => {
    if (!isSupabaseConfigured) {
      const current = readLocalCollection<Restaurant>('karavali_local_restaurants', FALLBACK_RESTAURANTS);
      const created: Restaurant = { ...item, id: `rest-${Date.now()}` };
      const next = [created, ...current];
      writeLocalCollection('karavali_local_restaurants', next, FALLBACK_RESTAURANTS);
      await fetchRestaurants();
      const codeSync = await syncAllRestaurants(next);
      return { item: created, codeSync };
    }
    const dbPayload = { ...item };
    delete dbPayload.city;
    const { data, error } = await supabase.from('restaurants').insert([dbPayload]).select().single();
    if (error) throw new Error(error.message);
    await fetchRestaurants();
    const codeSync = await syncAllRestaurants(null);
    return { item: data as Restaurant, codeSync };
  };

  const updateRestaurant = async (id: string, updates: Partial<Restaurant>) => {
    if (!isSupabaseConfigured) {
      const current = readLocalCollection<Restaurant>('karavali_local_restaurants', FALLBACK_RESTAURANTS);
      const next = current.map((r) => (r.id === id ? { ...r, ...updates } : r));
      writeLocalCollection('karavali_local_restaurants', next, FALLBACK_RESTAURANTS);
      await fetchRestaurants();
      return syncAllRestaurants(next);
    }
    const dbUpdates = { ...updates };
    delete dbUpdates.city;
    const { error } = await supabase.from('restaurants').update(dbUpdates).eq('id', id);
    if (error) throw new Error(error.message);
    await fetchRestaurants();
    return syncAllRestaurants(null);
  };

  const deleteRestaurant = async (id: string) => {
    if (!isSupabaseConfigured) {
      const current = readLocalCollection<Restaurant>('karavali_local_restaurants', FALLBACK_RESTAURANTS);
      const next = current.filter((r) => r.id !== id);
      writeLocalCollection('karavali_local_restaurants', next, FALLBACK_RESTAURANTS);
      await fetchRestaurants();
      return syncAllRestaurants(next);
    }
    const { error } = await supabase.from('restaurants').delete().eq('id', id);
    if (error) throw new Error(error.message);
    await fetchRestaurants();
    return syncAllRestaurants(null);
  };

  return { restaurants, loading, error, refetch: fetchRestaurants, createRestaurant, updateRestaurant, deleteRestaurant };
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

export function useEvents(cityId?: string, syncToCode = false) {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = useCallback(async () => {
    const localAll = readLocalCollection<Event>('karavali_local_events', FALLBACK_EVENTS);
    const fallback = cityId ? localAll.filter((e) => e.city_id === cityId) : localAll;

    const res = await fetchWithFallback(
      () => {
        let query = supabase.from('events').select('*').order('event_date');
        if (cityId) {
          query = query.eq('city_id', cityId);
        }
        return query;
      },
      fallback
    );
    setEvents(res.data);
    setError(res.error);
    setLoading(false);
  }, [cityId]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const syncAllEvents = (localItems: Event[] | null) =>
    maybeSyncToCode(syncToCode, 'events', localItems, () =>
      supabase.from('events').select('*').order('event_date')
    );

  const createEvent = async (item: Omit<Event, 'id'>) => {
    if (!isSupabaseConfigured) {
      const current = readLocalCollection<Event>('karavali_local_events', FALLBACK_EVENTS);
      const created: Event = { ...item, id: `ev-${Date.now()}` };
      const next = [created, ...current];
      writeLocalCollection('karavali_local_events', next, FALLBACK_EVENTS);
      await fetchEvents();
      const codeSync = await syncAllEvents(next);
      return { item: created, codeSync };
    }
    const { data, error } = await supabase.from('events').insert([item]).select().single();
    if (error) throw new Error(error.message);
    await fetchEvents();
    const codeSync = await syncAllEvents(null);
    return { item: data as Event, codeSync };
  };

  const updateEvent = async (id: string, updates: Partial<Event>) => {
    if (!isSupabaseConfigured) {
      const current = readLocalCollection<Event>('karavali_local_events', FALLBACK_EVENTS);
      const next = current.map((e) => (e.id === id ? { ...e, ...updates } : e));
      writeLocalCollection('karavali_local_events', next, FALLBACK_EVENTS);
      await fetchEvents();
      return syncAllEvents(next);
    }
    const { error } = await supabase.from('events').update(updates).eq('id', id);
    if (error) throw new Error(error.message);
    await fetchEvents();
    return syncAllEvents(null);
  };

  const deleteEvent = async (id: string) => {
    if (!isSupabaseConfigured) {
      const current = readLocalCollection<Event>('karavali_local_events', FALLBACK_EVENTS);
      const next = current.filter((e) => e.id !== id);
      writeLocalCollection('karavali_local_events', next, FALLBACK_EVENTS);
      await fetchEvents();
      return syncAllEvents(next);
    }
    const { error } = await supabase.from('events').delete().eq('id', id);
    if (error) throw new Error(error.message);
    await fetchEvents();
    return syncAllEvents(null);
  };

  return { events, loading, error, refetch: fetchEvents, createEvent, updateEvent, deleteEvent };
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

export function useWeather() {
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

export function useHotels(cityId?: string, syncToCode = false) {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHotels = useCallback(async () => {
    const localAll = readLocalCollection<Hotel>('karavali_local_hotels', FALLBACK_HOTELS);
    const fallback = cityId ? localAll.filter((h) => h.city_id === cityId) : localAll;

    const res = await fetchWithFallback(
      () => {
        let query = supabase.from('hotels').select('*').order('price_per_night_min', { ascending: true });
        if (cityId) {
          query = query.eq('city_id', cityId);
        }
        return query;
      },
      fallback
    );
    setHotels(res.data);
    setError(res.error);
    setLoading(false);
  }, [cityId]);

  useEffect(() => {
    fetchHotels();
  }, [fetchHotels]);

  const syncAllHotels = (localItems: Hotel[] | null) =>
    maybeSyncToCode(syncToCode, 'hotels', localItems, () =>
      supabase.from('hotels').select('*').order('price_per_night_min', { ascending: true })
    );

  const createHotel = async (item: Omit<Hotel, 'id'>) => {
    if (!isSupabaseConfigured) {
      const current = readLocalCollection<Hotel>('karavali_local_hotels', FALLBACK_HOTELS);
      const created: Hotel = { ...item, id: `hotel-${Date.now()}` };
      const next = [created, ...current];
      writeLocalCollection('karavali_local_hotels', next, FALLBACK_HOTELS);
      await fetchHotels();
      const codeSync = await syncAllHotels(next);
      return { item: created, codeSync };
    }
    const dbPayload = { ...item };
    delete dbPayload.city;
    const { data, error } = await supabase.from('hotels').insert([dbPayload]).select().single();
    if (error) throw new Error(error.message);
    await fetchHotels();
    const codeSync = await syncAllHotels(null);
    return { item: data as Hotel, codeSync };
  };

  const updateHotel = async (id: string, updates: Partial<Hotel>) => {
    if (!isSupabaseConfigured) {
      const current = readLocalCollection<Hotel>('karavali_local_hotels', FALLBACK_HOTELS);
      const next = current.map((h) => (h.id === id ? { ...h, ...updates } : h));
      writeLocalCollection('karavali_local_hotels', next, FALLBACK_HOTELS);
      await fetchHotels();
      return syncAllHotels(next);
    }
    const dbUpdates = { ...updates };
    delete dbUpdates.city;
    const { error } = await supabase.from('hotels').update(dbUpdates).eq('id', id);
    if (error) throw new Error(error.message);
    await fetchHotels();
    return syncAllHotels(null);
  };

  const deleteHotel = async (id: string) => {
    if (!isSupabaseConfigured) {
      const current = readLocalCollection<Hotel>('karavali_local_hotels', FALLBACK_HOTELS);
      const next = current.filter((h) => h.id !== id);
      writeLocalCollection('karavali_local_hotels', next, FALLBACK_HOTELS);
      await fetchHotels();
      return syncAllHotels(next);
    }
    const { error } = await supabase.from('hotels').delete().eq('id', id);
    if (error) throw new Error(error.message);
    await fetchHotels();
    return syncAllHotels(null);
  };

  return { hotels, loading, error, refetch: fetchHotels, createHotel, updateHotel, deleteHotel };
}

export function useDestinations(syncToCode = false) {
  const [destinations, setDestinations] = useState<DestinationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDestinations = useCallback(async () => {
    const localAll = readLocalCollection<DestinationItem>('karavali_local_destinations', FALLBACK_DESTINATIONS);
    const res = await fetchWithFallback(
      () => supabase.from('destinations').select('*').order('created_at', { ascending: false }),
      localAll
    );
    setDestinations(res.data);
    setError(res.error);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchDestinations();
  }, [fetchDestinations]);

  const syncAllDestinations = (localItems: DestinationItem[] | null) =>
    maybeSyncToCode(syncToCode, 'destinations', localItems, () =>
      supabase.from('destinations').select('*').order('created_at', { ascending: false })
    );

  const createDestination = async (item: Omit<DestinationItem, 'id' | 'created_at' | 'updated_at'>) => {
    if (!isSupabaseConfigured) {
      const current = readLocalCollection<DestinationItem>('karavali_local_destinations', FALLBACK_DESTINATIONS);
      const created: DestinationItem = {
        ...item,
        id: `dest-${Date.now()}`,
        created_at: new Date().toISOString(),
      };
      const next = [created, ...current];
      writeLocalCollection('karavali_local_destinations', next, FALLBACK_DESTINATIONS);
      await fetchDestinations();
      const codeSync = await syncAllDestinations(next);
      return { item: created, codeSync };
    }
    const { data, error } = await supabase.from('destinations').insert([item]).select().single();
    if (error) throw new Error(error.message);
    await fetchDestinations();
    const codeSync = await syncAllDestinations(null);
    return { item: data as DestinationItem, codeSync };
  };

  const updateDestination = async (id: string, updates: Partial<DestinationItem>) => {
    if (!isSupabaseConfigured) {
      const current = readLocalCollection<DestinationItem>('karavali_local_destinations', FALLBACK_DESTINATIONS);
      const next = current.map((d) =>
        d.id === id ? { ...d, ...updates, updated_at: new Date().toISOString() } : d
      );
      writeLocalCollection('karavali_local_destinations', next, FALLBACK_DESTINATIONS);
      await fetchDestinations();
      return syncAllDestinations(next);
    }
    const { error } = await supabase
      .from('destinations')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw new Error(error.message);
    await fetchDestinations();
    return syncAllDestinations(null);
  };

  const deleteDestination = async (id: string) => {
    if (!isSupabaseConfigured) {
      const current = readLocalCollection<DestinationItem>('karavali_local_destinations', FALLBACK_DESTINATIONS);
      const next = current.filter((d) => d.id !== id);
      writeLocalCollection('karavali_local_destinations', next, FALLBACK_DESTINATIONS);
      await fetchDestinations();
      return syncAllDestinations(next);
    }
    const { error } = await supabase.from('destinations').delete().eq('id', id);
    if (error) throw new Error(error.message);
    await fetchDestinations();
    return syncAllDestinations(null);
  };

  return {
    destinations,
    loading,
    error,
    refetch: fetchDestinations,
    createDestination,
    updateDestination,
    deleteDestination,
  };
}

export function useCrowdReports(destinationId?: string, includeAll = false, syncToCode = false) {
  const [reports, setReports] = useState<CrowdReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReports = useCallback(async () => {
    const nowIso = new Date().toISOString();
    const localAll = readLocalCollection<CrowdReport>('karavali_local_crowd_reports', FALLBACK_CROWD_REPORTS);
    const localFiltered = localAll.filter((r) => {
      const matchDest = !destinationId || r.destination_id === destinationId;
      const matchActive = includeAll || (r.status === 'active' && r.expires_at > nowIso);
      return matchDest && matchActive;
    });

    if (!isSupabaseConfigured) {
      setReports(localFiltered);
      setLoading(false);
      return;
    }

    try {
      let query = supabase
        .from('crowd_reports')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (destinationId) {
        query = query.eq('destination_id', destinationId);
      }
      if (!includeAll) {
        query = query.eq('status', 'active').gt('expires_at', nowIso);
      }

      const { data, error: queryError } = await query;
      if (queryError) throw new Error(queryError.message);
      setReports((data || []) as CrowdReport[]);
      setError(null);
    } catch (err) {
      setReports(localFiltered);
      setError(err instanceof Error ? err.message : 'Failed to load crowd reports');
    } finally {
      setLoading(false);
    }
  }, [destinationId, includeAll]);

  useEffect(() => {
    fetchReports();

    if (!isSupabaseConfigured) return;

    const channel = supabase
      .channel(`crowd_reports_${destinationId || 'all'}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'crowd_reports' },
        () => {
          fetchReports();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchReports, destinationId]);

  const submitReport = async (payload: {
    destination_id: string | null;
    place_name: string;
    city: string;
    user_id: string | null;
    reporter_name: string;
    crowd_level: CrowdLevel;
    waiting_time: string;
    notes?: string;
  }) => {
    const expiresAt = new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString();

    if (!isSupabaseConfigured) {
      const current = readLocalCollection<CrowdReport>('karavali_local_crowd_reports', FALLBACK_CROWD_REPORTS);
      const created: CrowdReport = {
        ...payload,
        notes: payload.notes || null,
        id: `cr-${Date.now()}`,
        status: 'active',
        expires_at: expiresAt,
        created_at: new Date().toISOString(),
      };
      writeLocalCollection('karavali_local_crowd_reports', [created, ...current], FALLBACK_CROWD_REPORTS);
      await fetchReports();
      return created;
    }

    const { data, error } = await supabase
      .from('crowd_reports')
      .insert([
        {
          ...payload,
          notes: payload.notes || null,
          status: 'active',
          expires_at: expiresAt,
        },
      ])
      .select()
      .single();

    if (error) throw new Error(error.message);
    await fetchReports();
    return data as CrowdReport;
  };

  const syncAllCrowdReports = (localItems: CrowdReport[] | null) =>
    maybeSyncToCode(syncToCode, 'crowd_reports', localItems, () =>
      supabase.from('crowd_reports').select('*').order('created_at', { ascending: false }).limit(50)
    );

  const moderateReport = async (id: string, status: CrowdReportStatus) => {
    if (!isSupabaseConfigured) {
      const current = readLocalCollection<CrowdReport>('karavali_local_crowd_reports', FALLBACK_CROWD_REPORTS);
      const next = current.map((r) => (r.id === id ? { ...r, status } : r));
      writeLocalCollection('karavali_local_crowd_reports', next, FALLBACK_CROWD_REPORTS);
      await fetchReports();
      return syncAllCrowdReports(next);
    }
    const { error } = await supabase.from('crowd_reports').update({ status }).eq('id', id);
    if (error) throw new Error(error.message);
    await fetchReports();
    return syncAllCrowdReports(null);
  };

  const deleteReport = async (id: string) => {
    if (!isSupabaseConfigured) {
      const current = readLocalCollection<CrowdReport>('karavali_local_crowd_reports', FALLBACK_CROWD_REPORTS);
      const next = current.filter((r) => r.id !== id);
      writeLocalCollection('karavali_local_crowd_reports', next, FALLBACK_CROWD_REPORTS);
      await fetchReports();
      return syncAllCrowdReports(next);
    }
    const { error } = await supabase.from('crowd_reports').delete().eq('id', id);
    if (error) throw new Error(error.message);
    await fetchReports();
    return syncAllCrowdReports(null);
  };

  return { reports, loading, error, refetch: fetchReports, submitReport, moderateReport, deleteReport };
}

export function useReviews(
  targetType?: TargetType,
  targetId?: string,
  includeHidden = false,
  syncToCode = false
) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReviews = useCallback(async () => {
    const localAll = readLocalCollection<Review>('karavali_local_reviews', FALLBACK_REVIEWS);
    const localFiltered = localAll.filter((r) => {
      const matchType = !targetType || r.target_type === targetType;
      const matchTarget = !targetId || r.target_id === targetId;
      const matchStatus = includeHidden || r.status === 'published';
      return matchType && matchTarget && matchStatus;
    });

    if (!isSupabaseConfigured) {
      setReviews(localFiltered);
      setLoading(false);
      return;
    }

    try {
      let query = supabase.from('reviews').select('*').order('created_at', { ascending: false });
      if (targetType) query = query.eq('target_type', targetType);
      if (targetId) query = query.eq('target_id', targetId);
      if (!includeHidden) query = query.eq('status', 'published');

      const { data, error: queryError } = await query;
      if (queryError) throw new Error(queryError.message);
      setReviews((data || []) as Review[]);
      setError(null);
    } catch (err) {
      setReviews(localFiltered);
      setError(err instanceof Error ? err.message : 'Failed to load reviews');
    } finally {
      setLoading(false);
    }
  }, [targetType, targetId, includeHidden]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const submitReview = async (payload: {
    user_id: string;
    author_name: string;
    target_type: TargetType;
    target_id: string;
    target_name: string;
    rating: number;
    comment: string;
  }) => {
    if (!isSupabaseConfigured) {
      const current = readLocalCollection<Review>('karavali_local_reviews', FALLBACK_REVIEWS);
      const created: Review = {
        ...payload,
        id: `rev-${Date.now()}`,
        status: 'published',
        created_at: new Date().toISOString(),
      };
      writeLocalCollection('karavali_local_reviews', [created, ...current], FALLBACK_REVIEWS);
      await fetchReviews();
      return created;
    }

    const { data, error } = await supabase
      .from('reviews')
      .insert([{ ...payload, status: 'published' }])
      .select()
      .single();
    if (error) throw new Error(error.message);
    await fetchReviews();
    return data as Review;
  };

  const syncAllReviews = (localItems: Review[] | null) =>
    maybeSyncToCode(syncToCode, 'reviews', localItems, () =>
      supabase.from('reviews').select('*').order('created_at', { ascending: false })
    );

  const moderateReview = async (id: string, status: 'published' | 'hidden') => {
    if (!isSupabaseConfigured) {
      const current = readLocalCollection<Review>('karavali_local_reviews', FALLBACK_REVIEWS);
      const next = current.map((r) => (r.id === id ? { ...r, status } : r));
      writeLocalCollection('karavali_local_reviews', next, FALLBACK_REVIEWS);
      await fetchReviews();
      return syncAllReviews(next);
    }
    const { error } = await supabase.from('reviews').update({ status }).eq('id', id);
    if (error) throw new Error(error.message);
    await fetchReviews();
    return syncAllReviews(null);
  };

  const deleteReview = async (id: string) => {
    if (!isSupabaseConfigured) {
      const current = readLocalCollection<Review>('karavali_local_reviews', FALLBACK_REVIEWS);
      const next = current.filter((r) => r.id !== id);
      writeLocalCollection('karavali_local_reviews', next, FALLBACK_REVIEWS);
      await fetchReviews();
      return syncAllReviews(next);
    }
    const { error } = await supabase.from('reviews').delete().eq('id', id);
    if (error) throw new Error(error.message);
    await fetchReviews();
    return syncAllReviews(null);
  };

  return { reviews, loading, error, refetch: fetchReviews, submitReview, moderateReview, deleteReview };
}

export function useFavorites(userId?: string) {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);

  const storageKey = userId ? `karavali_local_favorites_${userId}` : 'karavali_local_favorites_guest';

  const fetchFavorites = useCallback(async () => {
    if (!userId) {
      setFavorites([]);
      setLoading(false);
      return;
    }

    if (!isSupabaseConfigured) {
      setFavorites(readLocalCollection<Favorite>(storageKey, []));
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('favorites')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setFavorites((data || []) as Favorite[]);
    } catch {
      setFavorites(readLocalCollection<Favorite>(storageKey, []));
    } finally {
      setLoading(false);
    }
  }, [userId, storageKey]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const isFavorite = (targetType: TargetType, targetId: string) =>
    favorites.some((f) => f.target_type === targetType && f.target_id === targetId);

  const toggleFavorite = async (item: {
    target_type: TargetType;
    target_id: string;
    target_name: string;
    city?: string | null;
    image_url?: string | null;
  }) => {
    if (!userId) {
      throw new Error('Please sign in to save favorites.');
    }

    const existing = favorites.find(
      (f) => f.target_type === item.target_type && f.target_id === item.target_id
    );

    if (!isSupabaseConfigured) {
      const current = readLocalCollection<Favorite>(storageKey, []);
      if (existing) {
        const next = current.filter((f) => f.id !== existing.id);
        writeLocalCollection(storageKey, next, []);
        setFavorites(next);
        return false;
      }
      const created: Favorite = {
        id: `fav-${Date.now()}`,
        user_id: userId,
        target_type: item.target_type,
        target_id: item.target_id,
        target_name: item.target_name,
        city: item.city ?? null,
        image_url: item.image_url ?? null,
        created_at: new Date().toISOString(),
      };
      const next = [created, ...current];
      writeLocalCollection(storageKey, next, []);
      setFavorites(next);
      return true;
    }

    if (existing) {
      const { error } = await supabase.from('favorites').delete().eq('id', existing.id);
      if (error) throw new Error(error.message);
      await fetchFavorites();
      return false;
    }

    const { error } = await supabase.from('favorites').insert([
      {
        user_id: userId,
        target_type: item.target_type,
        target_id: item.target_id,
        target_name: item.target_name,
        city: item.city ?? null,
        image_url: item.image_url ?? null,
      },
    ]);
    if (error) throw new Error(error.message);
    await fetchFavorites();
    return true;
  };

  return { favorites, loading, isFavorite, toggleFavorite, refetch: fetchFavorites };
}

export function useCrowdLevels() {
  const { reports } = useCrowdReports();
  const levelToScore: Record<CrowdLevel, number> = {
    Low: 25,
    Moderate: 55,
    High: 80,
    'Very High': 95,
  };

  const crowds =
    reports.length > 0
      ? reports.slice(0, 6).map((r) => ({
          place: r.place_name,
          level: levelToScore[r.crowd_level] ?? 50,
          status: r.crowd_level,
        }))
      : [
          { place: 'Panambur Beach', level: 85, status: 'High' },
          { place: 'Kudroli Temple', level: 60, status: 'Moderate' },
          { place: 'City Centre Mall', level: 75, status: 'High' },
          { place: 'Pabbas Ice Cream', level: 95, status: 'Very High' },
        ];

  return { crowds };
}
