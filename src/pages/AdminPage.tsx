import { useState, useMemo, useEffect } from 'react';
import { GlassCard, Badge, SectionHeader } from '../components/UI';
import { useAuth } from '../hooks/useAuth';
import {
  useCities,
  useCrowdReports,
  useDestinations,
  useEvents,
  useHotels,
  useRestaurants,
  useReviews,
} from '../hooks/useData';
import {
  checkCodeSyncAvailable,
  syncAllCollectionsToCode,
  type CodeSyncResult,
} from '../lib/codeSync';
import {
  ADMIN_EMAIL,
  uploadMediaImage,
  type CrowdReportStatus,
  type DestinationCategory,
  type DestinationItem,
  type Event,
  type Hotel,
  type Restaurant,
} from '../lib/supabase';

type AdminTab = 'destinations' | 'restaurants' | 'hotels' | 'events' | 'crowd' | 'reviews';

const CITY_NAMES = ['Mangalore', 'Udupi', 'Moodbidri', 'Karkala', 'All'] as const;
const ADMIN_TAB_KEY = 'karavali_admin_active_tab';
const ADMIN_FEEDBACK_KEY = 'karavali_admin_feedback';

function readInitialTab(): AdminTab {
  try {
    const saved = sessionStorage.getItem(ADMIN_TAB_KEY) as AdminTab | null;
    if (
      saved &&
      ['destinations', 'restaurants', 'hotels', 'events', 'crowd', 'reviews'].includes(saved)
    ) {
      return saved;
    }
  } catch {
    // ignore
  }
  return 'destinations';
}

function readInitialFeedback(): string | null {
  try {
    const raw = sessionStorage.getItem(ADMIN_FEEDBACK_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(ADMIN_FEEDBACK_KEY);
    const parsed = JSON.parse(raw) as { message?: string; ts?: number };
    if (parsed?.message && parsed?.ts && Date.now() - parsed.ts < 10000) {
      return parsed.message;
    }
  } catch {
    // ignore
  }
  return null;
}

export function AdminPage() {
  const { user, isAdmin, signOut } = useAuth();
  const [activeTab, setActiveTabState] = useState<AdminTab>(readInitialTab);
  const [feedback, setFeedback] = useState<string | null>(readInitialFeedback);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [codeSyncAvailable, setCodeSyncAvailable] = useState<boolean | null>(null);
  const [syncingAll, setSyncingAll] = useState(false);

  const setActiveTab = (tab: AdminTab) => {
    setActiveTabState(tab);
    try {
      sessionStorage.setItem(ADMIN_TAB_KEY, tab);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    checkCodeSyncAvailable().then(setCodeSyncAvailable);
  }, []);

  const { cities } = useCities();
  const { destinations, createDestination, updateDestination, deleteDestination } = useDestinations(true);
  const { restaurants, createRestaurant, updateRestaurant, deleteRestaurant } = useRestaurants(undefined, true);
  const { hotels, createHotel, updateHotel, deleteHotel } = useHotels(undefined, true);
  const { events, createEvent, updateEvent, deleteEvent } = useEvents(undefined, true);
  const { reports, moderateReport, deleteReport } = useCrowdReports(undefined, true, true);
  const { reviews, moderateReview, deleteReview } = useReviews(undefined, undefined, true, true);

  const cityMap = useMemo(() => {
    const byName: Record<string, string> = {};
    const byId: Record<string, string> = {};
    for (const c of cities) {
      byName[c.name] = c.id;
      byId[c.id] = c.name;
    }
    return { byName, byId };
  }, [cities]);

  // ── Destination Form State ────────────────────────────────────────────────
  const [editingDestId, setEditingDestId] = useState<string | null>(null);
  const [editingDestOnlineUrl, setEditingDestOnlineUrl] = useState<string | null>(null);
  const [destForm, setDestForm] = useState({
    name: '',
    city: 'Udupi',
    category: 'Nature' as DestinationCategory,
    location: '',
    description: '',
    image_url: '',
    opening_hours: '6:00 AM - 6:00 PM',
    entry_fee: 'Free',
  });

  // ── Restaurant Form State ─────────────────────────────────────────────────
  const [editingRestId, setEditingRestId] = useState<string | null>(null);
  const [restForm, setRestForm] = useState({
    name: '',
    city: 'Mangalore',
    cuisine: '',
    price_range: '₹₹',
    rating: '4.5',
    address: '',
    image_url: '',
    is_local_favorite: true,
  });

  // ── Hotel Form State ──────────────────────────────────────────────────────
  const [editingHotelId, setEditingHotelId] = useState<string | null>(null);
  const [hotelForm, setHotelForm] = useState({
    name: '',
    city: 'Mangalore',
    type: 'Mid-Range',
    price_per_night_min: '1500',
    price_per_night_max: '3000',
    rating: '4.2',
    address: '',
    phone: '',
    image_url: '',
    amenities: 'WiFi, AC, Parking',
    is_student_friendly: true,
  });

  // ── Event Form State ──────────────────────────────────────────────────────
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [eventForm, setEventForm] = useState({
    name: '',
    city: 'Mangalore',
    event_type: 'Cultural',
    event_date: '',
    icon: '🎭',
    description: '',
  });

  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (
    file: File,
    folder: string,
    onUrl: (url: string) => void
  ) => {
    setUploading(true);
    setErrorMsg(null);
    try {
      const url = await uploadMediaImage(file, folder);
      onUrl(url);
      setFeedback('Image uploaded successfully.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="px-4 py-12 md:px-8 max-w-2xl mx-auto">
        <GlassCard hover={false} className="p-8 text-center space-y-4">
          <div className="text-4xl">🔐</div>
          <h2 className="text-2xl font-bold text-gray-900">Admin Access Restricted</h2>
          <p className="text-sm text-gray-600">
            This admin portal is restricted exclusively to{' '}
            <code className="bg-orange-50 px-1.5 py-0.5 rounded font-semibold text-orange-700">
              {ADMIN_EMAIL}
            </code>
            .
          </p>
          {user?.email && (
            <p className="text-xs text-gray-500">
              Signed in as <span className="font-medium text-gray-800">{user.email}</span>
            </p>
          )}
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => signOut()}
              className="rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 transition"
            >
              Sign Out &amp; Switch Account
            </button>
          </div>
        </GlassCard>
      </div>
    );
  }

  const notify = (msg: string, codeSync?: CodeSyncResult) => {
    const finalMsg =
      codeSync?.synced && codeSync.files?.length
        ? `${msg} Code edited: ${codeSync.files.join(', ')}`
        : msg;
    setFeedback(finalMsg);
    setErrorMsg(null);
    if (codeSync?.synced) {
      try {
        sessionStorage.setItem(
          ADMIN_FEEDBACK_KEY,
          JSON.stringify({ message: finalMsg, ts: Date.now() })
        );
      } catch {
        // ignore
      }
    }
  };

  const fail = (err: unknown) => {
    setErrorMsg(err instanceof Error ? err.message : 'Operation failed.');
    setFeedback(null);
  };

  const handleSyncAllToCode = async () => {
    setSyncingAll(true);
    setErrorMsg(null);
    try {
      const res = await syncAllCollectionsToCode({
        destinations,
        restaurants,
        hotels,
        events,
        crowd_reports: reports,
        reviews,
      });
      if (res.synced) {
        notify('All admin collections synced.', res);
      } else {
        setErrorMsg(res.error || 'Code sync is only available in the local dev server.');
      }
    } finally {
      setSyncingAll(false);
    }
  };

  const submitDestination = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const trimmedImg = destForm.image_url.trim();
      const payload = {
        city_id: cityMap.byName[destForm.city] || null,
        city: destForm.city,
        name: destForm.name.trim(),
        category: destForm.category,
        location: destForm.location.trim() || destForm.city,
        description: destForm.description.trim() || null,
        image_url: trimmedImg || '/images/explore-fallback.jpg',
        online_image_url: trimmedImg.startsWith('http')
          ? trimmedImg
          : editingDestId
            ? editingDestOnlineUrl
            : null,
        opening_hours: destForm.opening_hours.trim() || null,
        entry_fee: destForm.entry_fee.trim() || 'Free',
        latitude: null,
        longitude: null,
        google_maps_url: `https://www.google.com/maps/search/${encodeURIComponent(`${destForm.name} ${destForm.location || destForm.city}`)}`,
      };
      if (editingDestId) {
        const codeSync = await updateDestination(editingDestId, payload);
        notify('Destination updated.', codeSync);
      } else {
        const { codeSync } = await createDestination(payload);
        notify('Destination added.', codeSync);
      }
      setEditingDestId(null);
      setEditingDestOnlineUrl(null);
      setDestForm({
        name: '',
        city: 'Udupi',
        category: 'Nature',
        location: '',
        description: '',
        image_url: '',
        opening_hours: '6:00 AM - 6:00 PM',
        entry_fee: 'Free',
      });
    } catch (err) {
      fail(err);
    }
  };

  const startEditDestination = (d: DestinationItem) => {
    setEditingDestId(d.id);
    setEditingDestOnlineUrl(d.online_image_url || null);
    setDestForm({
      name: d.name,
      city: d.city,
      category: d.category,
      location: d.location,
      description: d.description || '',
      image_url: d.image_url || d.online_image_url || '',
      opening_hours: d.opening_hours || '6:00 AM - 6:00 PM',
      entry_fee: d.entry_fee || 'Free',
    });
  };

  const submitRestaurant = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const cityId = cityMap.byName[restForm.city] || cities[0]?.id || 'city-mangalore';
      const payload = {
        city_id: cityId,
        city: restForm.city,
        name: restForm.name.trim(),
        cuisine: restForm.cuisine.trim() || 'Coastal Cuisine',
        rating: Number(restForm.rating) || 4.5,
        price_range: restForm.price_range,
        is_local_favorite: restForm.is_local_favorite,
        icon: '🍽️',
        address: restForm.address.trim() || restForm.city,
        phone: null,
        google_maps_url: `https://www.google.com/maps/search/${encodeURIComponent(`${restForm.name} ${restForm.city}`)}`,
        image_url: restForm.image_url.trim() || null,
        opening_hours: null,
      };
      if (editingRestId) {
        const codeSync = await updateRestaurant(editingRestId, payload);
        notify('Restaurant updated.', codeSync);
      } else {
        const { codeSync } = await createRestaurant(payload);
        notify('Restaurant added.', codeSync);
      }
      setEditingRestId(null);
      setRestForm({
        name: '',
        city: 'Mangalore',
        cuisine: '',
        price_range: '₹₹',
        rating: '4.5',
        address: '',
        image_url: '',
        is_local_favorite: true,
      });
    } catch (err) {
      fail(err);
    }
  };

  const startEditRestaurant = (r: Restaurant) => {
    setEditingRestId(r.id);
    setRestForm({
      name: r.name,
      city: r.city || cityMap.byId[r.city_id] || 'Mangalore',
      cuisine: r.cuisine || '',
      price_range: r.price_range || '₹₹',
      rating: String(r.rating),
      address: r.address || '',
      image_url: r.image_url || '',
      is_local_favorite: r.is_local_favorite,
    });
  };

  const submitHotel = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const cityId = cityMap.byName[hotelForm.city] || cities[0]?.id || 'city-mangalore';
      const payload = {
        city_id: cityId,
        city: hotelForm.city,
        name: hotelForm.name.trim(),
        type: hotelForm.type,
        icon: '🏨',
        rating: Number(hotelForm.rating) || 4.2,
        price_per_night_min: Number(hotelForm.price_per_night_min) || 1000,
        price_per_night_max: Number(hotelForm.price_per_night_max) || 2500,
        currency: '₹',
        address: hotelForm.address.trim() || hotelForm.city,
        phone: hotelForm.phone.trim() || null,
        website_url: null,
        google_maps_url: `https://www.google.com/maps/search/${encodeURIComponent(`${hotelForm.name} ${hotelForm.city}`)}`,
        image_url: hotelForm.image_url.trim() || null,
        latitude: null,
        longitude: null,
        amenities: hotelForm.amenities
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        check_in_time: '12:00 PM',
        check_out_time: '11:00 AM',
        description: null,
        is_student_friendly: hotelForm.is_student_friendly,
      };
      if (editingHotelId) {
        const codeSync = await updateHotel(editingHotelId, payload);
        notify('Stay updated.', codeSync);
      } else {
        const { codeSync } = await createHotel(payload);
        notify('Stay added.', codeSync);
      }
      setEditingHotelId(null);
      setHotelForm({
        name: '',
        city: 'Mangalore',
        type: 'Mid-Range',
        price_per_night_min: '1500',
        price_per_night_max: '3000',
        rating: '4.2',
        address: '',
        phone: '',
        image_url: '',
        amenities: 'WiFi, AC, Parking',
        is_student_friendly: true,
      });
    } catch (err) {
      fail(err);
    }
  };

  const startEditHotel = (h: Hotel) => {
    setEditingHotelId(h.id);
    setHotelForm({
      name: h.name,
      city: h.city || cityMap.byId[h.city_id] || 'Mangalore',
      type: h.type,
      price_per_night_min: String(h.price_per_night_min),
      price_per_night_max: String(h.price_per_night_max),
      rating: String(h.rating),
      address: h.address,
      phone: h.phone || '',
      image_url: h.image_url || '',
      amenities: (h.amenities || []).join(', '),
      is_student_friendly: h.is_student_friendly,
    });
  };

  const submitEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const cityId = cityMap.byName[eventForm.city] || cities[0]?.id || 'city-mangalore';
      const payload = {
        city_id: cityId,
        name: eventForm.name.trim(),
        event_type: eventForm.event_type,
        event_date: eventForm.event_date.trim() || 'TBA',
        icon: eventForm.icon.trim() || '🎭',
        description: eventForm.description.trim() || null,
        website_url: null,
      };
      if (editingEventId) {
        const codeSync = await updateEvent(editingEventId, payload);
        notify('Event updated.', codeSync);
      } else {
        const { codeSync } = await createEvent(payload);
        notify('Event added.', codeSync);
      }
      setEditingEventId(null);
      setEventForm({
        name: '',
        city: 'Mangalore',
        event_type: 'Cultural',
        event_date: '',
        icon: '🎭',
        description: '',
      });
    } catch (err) {
      fail(err);
    }
  };

  const startEditEvent = (ev: Event) => {
    setEditingEventId(ev.id);
    setEventForm({
      name: ev.name,
      city: cityMap.byId[ev.city_id] || 'Mangalore',
      event_type: ev.event_type,
      event_date: ev.event_date || '',
      icon: ev.icon,
      description: ev.description || '',
    });
  };

  return (
    <div className="space-y-8 px-4 py-6 md:px-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <SectionHeader
          title="Admin Content Studio"
          subtitle="Manage destinations, restaurants, stays, events, crowd reports & reviews — edits automatically sync to source code"
          accent="from-orange-600 to-amber-500"
        />

        <div className="flex flex-wrap items-center gap-2">
          {codeSyncAvailable !== null && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                codeSyncAvailable
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-amber-200 bg-amber-50 text-amber-700'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  codeSyncAvailable ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              {codeSyncAvailable ? 'Code Auto-Sync: Active' : 'Code Auto-Sync: Dev Server Only'}
            </span>
          )}
          {codeSyncAvailable && (
            <button
              type="button"
              disabled={syncingAll}
              onClick={handleSyncAllToCode}
              className="rounded-xl border border-orange-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-orange-700 hover:bg-orange-50 disabled:opacity-50 transition"
            >
              {syncingAll ? 'Syncing Code...' : 'Sync All to Code'}
            </button>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        {[
          { label: 'Destinations', count: destinations.length, tab: 'destinations' as AdminTab },
          { label: 'Restaurants', count: restaurants.length, tab: 'restaurants' as AdminTab },
          { label: 'Stays', count: hotels.length, tab: 'hotels' as AdminTab },
          { label: 'Events', count: events.length, tab: 'events' as AdminTab },
          { label: 'Crowd Reports', count: reports.length, tab: 'crowd' as AdminTab },
          { label: 'Reviews', count: reviews.length, tab: 'reviews' as AdminTab },
        ].map((stat) => (
          <button
            key={stat.tab}
            type="button"
            onClick={() => setActiveTab(stat.tab)}
            className={`rounded-2xl border p-4 text-left transition ${
              activeTab === stat.tab
                ? 'border-orange-600 bg-orange-600 text-white shadow-sm'
                : 'border-orange-200 bg-white text-gray-900 hover:bg-orange-50'
            }`}
          >
            <div className="text-2xl font-black">{stat.count}</div>
            <div className={`text-xs ${activeTab === stat.tab ? 'text-orange-100' : 'text-gray-500'}`}>
              {stat.label}
            </div>
          </button>
        ))}
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {feedback}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {/* 1. DESTINATIONS MANAGER */}
      {activeTab === 'destinations' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <GlassCard hover={false} className="p-6 lg:col-span-1">
            <h3 className="font-bold text-lg text-gray-900 mb-4">
              {editingDestId ? 'Edit Destination' : 'Add New Destination'}
            </h3>
            <form onSubmit={submitDestination} className="space-y-3">
              <input
                required
                placeholder="Destination name"
                value={destForm.name}
                onChange={(e) => setDestForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full rounded-xl border border-orange-200 px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={destForm.city}
                  onChange={(e) => setDestForm((p) => ({ ...p, city: e.target.value }))}
                  className="rounded-xl border border-orange-200 px-3 py-2 text-sm"
                >
                  {CITY_NAMES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={destForm.category}
                  onChange={(e) =>
                    setDestForm((p) => ({ ...p, category: e.target.value as DestinationCategory }))
                  }
                  className="rounded-xl border border-orange-200 px-3 py-2 text-sm"
                >
                  <option value="Nature">Nature</option>
                  <option value="Culture">Culture</option>
                  <option value="History">History</option>
                </select>
              </div>
              <input
                required
                placeholder="Location (e.g., Malpe, Udupi)"
                value={destForm.location}
                onChange={(e) => setDestForm((p) => ({ ...p, location: e.target.value }))}
                className="w-full rounded-xl border border-orange-200 px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  placeholder="Opening hours"
                  value={destForm.opening_hours}
                  onChange={(e) => setDestForm((p) => ({ ...p, opening_hours: e.target.value }))}
                  className="rounded-xl border border-orange-200 px-3 py-2 text-xs"
                />
                <input
                  placeholder="Entry fee"
                  value={destForm.entry_fee}
                  onChange={(e) => setDestForm((p) => ({ ...p, entry_fee: e.target.value }))}
                  className="rounded-xl border border-orange-200 px-3 py-2 text-xs"
                />
              </div>
              <input
                placeholder="Image URL or upload below"
                value={destForm.image_url}
                onChange={(e) => setDestForm((p) => ({ ...p, image_url: e.target.value }))}
                className="w-full rounded-xl border border-orange-200 px-3 py-2 text-xs"
              />
              <label className="block text-xs text-gray-600">
                Upload Image:
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImageUpload(f, 'destinations', (url) => setDestForm((p) => ({ ...p, image_url: url })));
                  }}
                  className="mt-1 block w-full text-xs"
                />
              </label>
              <textarea
                rows={3}
                placeholder="Description"
                value={destForm.description}
                onChange={(e) => setDestForm((p) => ({ ...p, description: e.target.value }))}
                className="w-full rounded-xl border border-orange-200 px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-orange-600 py-2 text-sm font-semibold text-white hover:bg-orange-700"
                >
                  {editingDestId ? 'Save Changes' : 'Add Destination'}
                </button>
                {editingDestId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingDestId(null);
                      setEditingDestOnlineUrl(null);
                    }}
                    className="rounded-xl border border-orange-200 px-3 py-2 text-xs"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </GlassCard>

          <div className="lg:col-span-2 space-y-3">
            {destinations.map((d) => (
              <GlassCard key={d.id} hover={false} className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={d.image_url || d.online_image_url || '/images/explore-fallback.jpg'}
                    alt={d.name}
                    onError={(e) => {
                      e.currentTarget.src = '/images/explore-fallback.jpg';
                    }}
                    className="w-14 h-14 rounded-xl object-cover bg-orange-100 flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-bold text-gray-900 truncate">{d.name}</div>
                    <div className="text-xs text-gray-500">
                      {d.city} · {d.category} · {d.entry_fee || 'Free'}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => startEditDestination(d)}
                    className="rounded-lg border border-orange-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-orange-50"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      deleteDestination(d.id)
                        .then((codeSync) => notify('Destination deleted.', codeSync))
                        .catch(fail)
                    }
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100"
                  >
                    Delete
                  </button>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* 2. RESTAURANTS MANAGER */}
      {activeTab === 'restaurants' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <GlassCard hover={false} className="p-6 lg:col-span-1">
            <h3 className="font-bold text-lg text-gray-900 mb-4">
              {editingRestId ? 'Edit Restaurant' : 'Add Restaurant'}
            </h3>
            <form onSubmit={submitRestaurant} className="space-y-3">
              <input
                required
                placeholder="Restaurant name"
                value={restForm.name}
                onChange={(e) => setRestForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full rounded-xl border border-orange-200 px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={restForm.city}
                  onChange={(e) => setRestForm((p) => ({ ...p, city: e.target.value }))}
                  className="rounded-xl border border-orange-200 px-3 py-2 text-sm"
                >
                  {['Mangalore', 'Udupi', 'Moodbidri', 'Karkala'].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={restForm.price_range}
                  onChange={(e) => setRestForm((p) => ({ ...p, price_range: e.target.value }))}
                  className="rounded-xl border border-orange-200 px-3 py-2 text-sm"
                >
                  <option value="₹">₹ (Budget)</option>
                  <option value="₹₹">₹₹ (Moderate)</option>
                  <option value="₹₹₹">₹₹₹ (Premium)</option>
                </select>
              </div>
              <input
                placeholder="Cuisine (e.g., Coastal Seafood)"
                value={restForm.cuisine}
                onChange={(e) => setRestForm((p) => ({ ...p, cuisine: e.target.value }))}
                className="w-full rounded-xl border border-orange-200 px-3 py-2 text-sm"
              />
              <input
                placeholder="Address"
                value={restForm.address}
                onChange={(e) => setRestForm((p) => ({ ...p, address: e.target.value }))}
                className="w-full rounded-xl border border-orange-200 px-3 py-2 text-sm"
              />
              <input
                placeholder="Image URL or upload below"
                value={restForm.image_url}
                onChange={(e) => setRestForm((p) => ({ ...p, image_url: e.target.value }))}
                className="w-full rounded-xl border border-orange-200 px-3 py-2 text-xs"
              />
              <label className="block text-xs text-gray-600">
                Upload Image:
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImageUpload(f, 'restaurants', (url) => setRestForm((p) => ({ ...p, image_url: url })));
                  }}
                  className="mt-1 block w-full text-xs"
                />
              </label>
              <label className="flex items-center gap-2 text-xs text-gray-700">
                <input
                  type="checkbox"
                  checked={restForm.is_local_favorite}
                  onChange={(e) => setRestForm((p) => ({ ...p, is_local_favorite: e.target.checked }))}
                />
                Mark as Local Favorite
              </label>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-orange-600 py-2 text-sm font-semibold text-white hover:bg-orange-700"
                >
                  {editingRestId ? 'Save Changes' : 'Add Restaurant'}
                </button>
                {editingRestId && (
                  <button
                    type="button"
                    onClick={() => setEditingRestId(null)}
                    className="rounded-xl border border-orange-200 px-3 py-2 text-xs"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </GlassCard>

          <div className="lg:col-span-2 space-y-3">
            {restaurants.map((r) => (
              <GlassCard key={r.id} hover={false} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="font-bold text-gray-900">{r.name}</div>
                  <div className="text-xs text-gray-500">
                    {r.city || cityMap.byId[r.city_id]} · {r.cuisine} · ★ {r.rating}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => startEditRestaurant(r)}
                    className="rounded-lg border border-orange-200 px-3 py-1.5 text-xs"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      deleteRestaurant(r.id)
                        .then((codeSync) => notify('Restaurant deleted.', codeSync))
                        .catch(fail)
                    }
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* 3. HOTELS / STAYS MANAGER */}
      {activeTab === 'hotels' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <GlassCard hover={false} className="p-6 lg:col-span-1">
            <h3 className="font-bold text-lg text-gray-900 mb-4">
              {editingHotelId ? 'Edit Stay' : 'Add Accommodation'}
            </h3>
            <form onSubmit={submitHotel} className="space-y-3">
              <input
                required
                placeholder="Stay / Hotel name"
                value={hotelForm.name}
                onChange={(e) => setHotelForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full rounded-xl border border-orange-200 px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={hotelForm.city}
                  onChange={(e) => setHotelForm((p) => ({ ...p, city: e.target.value }))}
                  className="rounded-xl border border-orange-200 px-3 py-2 text-sm"
                >
                  {['Mangalore', 'Udupi', 'Moodbidri', 'Karkala'].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={hotelForm.type}
                  onChange={(e) => setHotelForm((p) => ({ ...p, type: e.target.value }))}
                  className="rounded-xl border border-orange-200 px-3 py-2 text-sm"
                >
                  {['Luxury', 'Mid-Range', 'Budget', 'Resort', 'Hostel', 'Pilgrim', 'Heritage'].map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min ₹/night"
                  value={hotelForm.price_per_night_min}
                  onChange={(e) => setHotelForm((p) => ({ ...p, price_per_night_min: e.target.value }))}
                  className="rounded-xl border border-orange-200 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  placeholder="Max ₹/night"
                  value={hotelForm.price_per_night_max}
                  onChange={(e) => setHotelForm((p) => ({ ...p, price_per_night_max: e.target.value }))}
                  className="rounded-xl border border-orange-200 px-3 py-2 text-sm"
                />
              </div>
              <input
                placeholder="Address"
                value={hotelForm.address}
                onChange={(e) => setHotelForm((p) => ({ ...p, address: e.target.value }))}
                className="w-full rounded-xl border border-orange-200 px-3 py-2 text-sm"
              />
              <input
                placeholder="Amenities (comma-separated)"
                value={hotelForm.amenities}
                onChange={(e) => setHotelForm((p) => ({ ...p, amenities: e.target.value }))}
                className="w-full rounded-xl border border-orange-200 px-3 py-2 text-xs"
              />
              <input
                placeholder="Image URL or upload below"
                value={hotelForm.image_url}
                onChange={(e) => setHotelForm((p) => ({ ...p, image_url: e.target.value }))}
                className="w-full rounded-xl border border-orange-200 px-3 py-2 text-xs"
              />
              <label className="block text-xs text-gray-600">
                Upload Image:
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImageUpload(f, 'hotels', (url) => setHotelForm((p) => ({ ...p, image_url: url })));
                  }}
                  className="mt-1 block w-full text-xs"
                />
              </label>
              <label className="flex items-center gap-2 text-xs text-gray-700">
                <input
                  type="checkbox"
                  checked={hotelForm.is_student_friendly}
                  onChange={(e) => setHotelForm((p) => ({ ...p, is_student_friendly: e.target.checked }))}
                />
                Student Friendly
              </label>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-orange-600 py-2 text-sm font-semibold text-white hover:bg-orange-700"
                >
                  {editingHotelId ? 'Save Stay' : 'Add Stay'}
                </button>
                {editingHotelId && (
                  <button
                    type="button"
                    onClick={() => setEditingHotelId(null)}
                    className="rounded-xl border border-orange-200 px-3 py-2 text-xs"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </GlassCard>

          <div className="lg:col-span-2 space-y-3">
            {hotels.map((h) => (
              <GlassCard key={h.id} hover={false} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="font-bold text-gray-900">{h.name}</div>
                  <div className="text-xs text-gray-500">
                    {h.city || cityMap.byId[h.city_id]} · {h.type} · ₹{h.price_per_night_min}–₹{h.price_per_night_max}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => startEditHotel(h)}
                    className="rounded-lg border border-orange-200 px-3 py-1.5 text-xs"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      deleteHotel(h.id)
                        .then((codeSync) => notify('Stay deleted.', codeSync))
                        .catch(fail)
                    }
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* 4. EVENTS MANAGER */}
      {activeTab === 'events' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <GlassCard hover={false} className="p-6 lg:col-span-1">
            <h3 className="font-bold text-lg text-gray-900 mb-4">
              {editingEventId ? 'Edit Event' : 'Add Festival / Event'}
            </h3>
            <form onSubmit={submitEvent} className="space-y-3">
              <input
                required
                placeholder="Event name"
                value={eventForm.name}
                onChange={(e) => setEventForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full rounded-xl border border-orange-200 px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={eventForm.city}
                  onChange={(e) => setEventForm((p) => ({ ...p, city: e.target.value }))}
                  className="rounded-xl border border-orange-200 px-3 py-2 text-sm"
                >
                  {['Mangalore', 'Udupi', 'Moodbidri', 'Karkala'].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={eventForm.event_type}
                  onChange={(e) => setEventForm((p) => ({ ...p, event_type: e.target.value }))}
                  className="rounded-xl border border-orange-200 px-3 py-2 text-sm"
                >
                  {['Cultural', 'Traditional', 'Spiritual', 'Art & Culture'].map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <input
                placeholder="Date / Season (e.g., October)"
                value={eventForm.event_date}
                onChange={(e) => setEventForm((p) => ({ ...p, event_date: e.target.value }))}
                className="w-full rounded-xl border border-orange-200 px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Description"
                value={eventForm.description}
                onChange={(e) => setEventForm((p) => ({ ...p, description: e.target.value }))}
                className="w-full rounded-xl border border-orange-200 px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-orange-600 py-2 text-sm font-semibold text-white hover:bg-orange-700"
                >
                  {editingEventId ? 'Save Event' : 'Add Event'}
                </button>
                {editingEventId && (
                  <button
                    type="button"
                    onClick={() => setEditingEventId(null)}
                    className="rounded-xl border border-orange-200 px-3 py-2 text-xs"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </GlassCard>

          <div className="lg:col-span-2 space-y-3">
            {events.map((ev) => (
              <GlassCard key={ev.id} hover={false} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="font-bold text-gray-900">
                    {ev.icon} {ev.name}
                  </div>
                  <div className="text-xs text-gray-500">
                    {cityMap.byId[ev.city_id] || 'Coastal Karnataka'} · {ev.event_type} · {ev.event_date}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => startEditEvent(ev)}
                    className="rounded-lg border border-orange-200 px-3 py-1.5 text-xs"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      deleteEvent(ev.id)
                        .then((codeSync) => notify('Event deleted.', codeSync))
                        .catch(fail)
                    }
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* 5. CROWD REPORTS MODERATION */}
      {activeTab === 'crowd' && (
        <div className="space-y-3">
          {reports.length === 0 ? (
            <GlassCard hover={false} className="p-8 text-center text-sm text-gray-500">
              No crowd reports submitted yet.
            </GlassCard>
          ) : (
            reports.map((report) => (
              <GlassCard key={report.id} hover={false} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-900">{report.place_name}</span>
                    <Badge color={report.status === 'active' ? 'emerald' : 'rose'}>{report.status}</Badge>
                    <Badge color="amber">{report.crowd_level}</Badge>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {report.city} · Wait: {report.waiting_time || 'N/A'} · By {report.reporter_name || 'Traveler'}
                  </div>
                  {report.notes && <p className="text-xs text-gray-700 mt-1">{report.notes}</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {(['active', 'flagged', 'expired', 'removed'] as CrowdReportStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() =>
                        moderateReport(report.id, st)
                          .then((codeSync) => notify(`Report marked ${st}.`, codeSync))
                          .catch(fail)
                      }
                      className={`rounded-lg border px-2.5 py-1 text-xs capitalize ${
                        report.status === st
                          ? 'bg-orange-600 border-orange-600 text-white'
                          : 'border-orange-200 text-gray-700 hover:bg-orange-50'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      deleteReport(report.id)
                        .then((codeSync) => notify('Report deleted.', codeSync))
                        .catch(fail)
                    }
                    className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </GlassCard>
            ))
          )}
        </div>
      )}

      {/* 6. REVIEWS MODERATION */}
      {activeTab === 'reviews' && (
        <div className="space-y-3">
          {reviews.length === 0 ? (
            <GlassCard hover={false} className="p-8 text-center text-sm text-gray-500">
              No reviews submitted yet.
            </GlassCard>
          ) : (
            reviews.map((rev) => (
              <GlassCard key={rev.id} hover={false} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-900">{rev.target_name}</span>
                    <Badge color={rev.status === 'published' ? 'emerald' : 'rose'}>{rev.status}</Badge>
                    <span className="text-xs text-orange-500">{'★'.repeat(rev.rating)}</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {rev.target_type} · By {rev.author_name}
                  </div>
                  <p className="text-sm text-gray-700 mt-1">{rev.comment}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      moderateReview(rev.id, rev.status === 'published' ? 'hidden' : 'published')
                        .then((codeSync) => notify('Review visibility updated.', codeSync))
                        .catch(fail)
                    }
                    className="rounded-lg border border-orange-200 px-3 py-1.5 text-xs"
                  >
                    {rev.status === 'published' ? 'Hide' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      deleteReview(rev.id)
                        .then((codeSync) => notify('Review deleted.', codeSync))
                        .catch(fail)
                    }
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </GlassCard>
            ))
          )}
        </div>
      )}
    </div>
  );
}
