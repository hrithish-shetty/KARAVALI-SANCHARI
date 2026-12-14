import { useState, useEffect } from 'react';
import { GlassCard, Badge, SectionHeader } from '../components/UI';
import { useAuth } from '../hooks/useAuth';
import { useFavorites, useSavedTrips } from '../hooks/useData';
import { isSupabaseConfigured } from '../lib/supabase';
import { openGoogleMaps } from '../lib/utils';

const AVATAR_CHOICES = ['👤', '🧭', '🏄', '🌿', '🛕', '🍛', '📷', '🎒'];
const CITIES = ['Mangalore', 'Udupi', 'Moodbidri', 'Karkala'];
const INTEREST_OPTIONS = ['Beaches', 'Temples', 'Heritage', 'Seafood', 'Trekking', 'Festivals', 'Surfing', 'Budget Travel'];

interface ProfilePageProps {
  onNavigate?: (page: string) => void;
}

export function ProfilePage({ onNavigate }: ProfilePageProps) {
  const { user, profile, isAdmin, updateProfile, signOut } = useAuth();
  const { favorites, toggleFavorite } = useFavorites(user?.id);
  const { trips, deleteTrip } = useSavedTrips();

  const [displayName, setDisplayName] = useState(profile?.display_name || '');
  const [avatar, setAvatar] = useState(profile?.avatar || '👤');
  const [preferredCity, setPreferredCity] = useState(profile?.preferred_city || 'Mangalore');
  const [interests, setInterests] = useState<string[]>(profile?.travel_interests || []);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name || '');
      setAvatar(profile.avatar || '👤');
      setPreferredCity(profile.preferred_city || 'Mangalore');
      setInterests(profile.travel_interests || []);
    }
  }, [profile]);

  const toggleInterest = (tag: string) => {
    setInterests((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    setErrorMsg(null);
    const { error } = await updateProfile({
      display_name: displayName.trim() || 'Traveler',
      avatar,
      preferred_city: preferredCity,
      travel_interests: interests,
    });
    if (error) {
      setErrorMsg(error.message);
    } else {
      setStatusMsg('Profile preferences saved.');
    }
    setSaving(false);
  };

  const handleLocalAdminToggle = async () => {
    if (isSupabaseConfigured) return;
    await updateProfile({ role: isAdmin ? 'user' : 'admin' });
  };

  return (
    <div className="space-y-8 px-4 py-6 md:px-8">
      <SectionHeader
        title="My Profile & Favorites"
        subtitle="Manage your travel preferences, saved places, and itineraries"
        accent="from-orange-600 to-amber-500"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Form */}
        <GlassCard hover={false} className="p-6 lg:col-span-1 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-orange-100 border border-orange-200 flex items-center justify-center text-2xl">
                {avatar}
              </div>
              <div>
                <div className="font-bold text-gray-900">{profile?.display_name || user?.email}</div>
                <div className="text-xs text-gray-500">{user?.email}</div>
              </div>
            </div>
            <Badge color={isAdmin ? 'emerald' : 'amber'}>
              {isAdmin ? 'Admin' : 'Traveler'}
            </Badge>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-xl border border-orange-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Avatar</label>
              <div className="flex flex-wrap gap-1.5">
                {AVATAR_CHOICES.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setAvatar(icon)}
                    className={`w-9 h-9 rounded-xl border text-lg transition ${
                      avatar === icon
                        ? 'border-orange-600 bg-orange-100'
                        : 'border-orange-200 bg-white hover:bg-orange-50'
                    }`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Preferred Base City</label>
              <select
                value={preferredCity}
                onChange={(e) => setPreferredCity(e.target.value)}
                className="w-full rounded-xl border border-orange-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-orange-500 focus:outline-none"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">Travel Interests</label>
              <div className="flex flex-wrap gap-1.5">
                {INTEREST_OPTIONS.map((tag) => {
                  const selected = interests.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleInterest(tag)}
                      className={`px-2.5 py-1 rounded-full text-xs border transition ${
                        selected
                          ? 'bg-orange-600 border-orange-600 text-white'
                          : 'bg-orange-50 border-orange-200 text-gray-700 hover:bg-orange-100'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            {statusMsg && <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">{statusMsg}</p>}
            {errorMsg && <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{errorMsg}</p>}

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-orange-600 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 transition disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Preferences'}
            </button>
          </form>

          {!isSupabaseConfigured && (
            <div className="pt-4 border-t border-orange-100 space-y-2">
              <div className="text-xs text-gray-600">
                Running in local mode (no `.env` Supabase keys yet).
              </div>
              <button
                type="button"
                onClick={handleLocalAdminToggle}
                className="w-full rounded-xl border border-orange-300 bg-orange-50 py-2 text-xs font-semibold text-orange-700 hover:bg-orange-100 transition"
              >
                {isAdmin ? 'Switch to Traveler Mode (Local)' : 'Enable Admin Mode (Local Demo)'}
              </button>
            </div>
          )}

          {isAdmin && onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="w-full rounded-xl bg-gray-900 py-2.5 text-xs font-semibold text-white hover:bg-gray-800 transition"
            >
              Open Admin Dashboard →
            </button>
          )}

          <button
            type="button"
            onClick={() => signOut()}
            className="w-full rounded-xl border border-red-200 bg-red-50 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 transition"
          >
            Sign Out
          </button>
        </GlassCard>

        {/* Favorites & Saved Trips */}
        <div className="lg:col-span-2 space-y-6">
          <GlassCard hover={false} className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Saved Favorites</h3>
                <p className="text-xs text-gray-600">Places, restaurants, and stays you bookmarked</p>
              </div>
              <Badge color="rose">{favorites.length} Saved</Badge>
            </div>

            {favorites.length === 0 ? (
              <div className="py-8 text-center text-sm text-gray-500">
                No favorites yet. Tap the ❤️ button on any destination, restaurant, or hotel!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {favorites.map((fav) => (
                  <div
                    key={fav.id}
                    className="flex items-center gap-3 rounded-xl border border-orange-200 bg-orange-50/40 p-3"
                  >
                    <img
                      src={fav.image_url || '/images/explore-fallback.jpg'}
                      alt={fav.target_name}
                      onError={(e) => {
                        e.currentTarget.src = '/images/explore-fallback.jpg';
                      }}
                      className="w-14 h-14 rounded-lg object-cover bg-orange-100 flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm text-gray-900 truncate">{fav.target_name}</div>
                      <div className="text-xs text-gray-500 capitalize">
                        {fav.target_type} {fav.city ? `· ${fav.city}` : ''}
                      </div>
                      <div className="mt-1.5 flex items-center gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => openGoogleMaps(`${fav.target_name} ${fav.city || ''}`)}
                          className="text-orange-600 hover:underline font-medium"
                        >
                          Maps →
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            toggleFavorite({
                              target_type: fav.target_type,
                              target_id: fav.target_id,
                              target_name: fav.target_name,
                            }).catch(() => {})
                          }
                          className="text-red-500 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

          <GlassCard hover={false} className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Saved Trips</h3>
                <p className="text-xs text-gray-600">Itineraries created with Namma AI</p>
              </div>
              <Badge color="amber">{trips.length} Trips</Badge>
            </div>

            {trips.length === 0 ? (
              <div className="py-6 text-center text-sm text-gray-500">
                No saved itineraries yet. Visit Namma AI to generate and save a trip!
              </div>
            ) : (
              <div className="space-y-3">
                {trips.map((trip) => (
                  <div
                    key={trip.id}
                    className="flex items-center justify-between rounded-xl border border-orange-200 bg-white p-3.5"
                  >
                    <div>
                      <div className="font-semibold text-sm text-gray-900">{trip.name}</div>
                      <div className="text-xs text-gray-500">
                        {trip.city} · {trip.days} {trip.days === 1 ? 'day' : 'days'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteTrip(trip.id)}
                      className="text-xs text-red-500 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
