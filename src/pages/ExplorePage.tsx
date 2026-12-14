import { useState } from 'react';
import { SectionHeader } from '../components/UI';
import { DestinationCard } from '../components/DestinationCard';
import { PlaceEngagementModal } from '../components/PlaceEngagementModal';
import { useAuth } from '../hooks/useAuth';
import { useCities, useCrowdReports, useDestinations, useFavorites } from '../hooks/useData';
import type { DestinationItem } from '../lib/supabase';

const tabs = ['Nature', 'Culture', 'History'] as const;

export function ExplorePage() {
  const [activeCity, setActiveCity] = useState('All');
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>('Nature');
  const [selectedPlace, setSelectedPlace] = useState<{
    place: DestinationItem;
    tab: 'reviews' | 'crowd';
  } | null>(null);

  const { user } = useAuth();
  const { cities } = useCities();
  const { destinations, loading } = useDestinations();
  const { reports } = useCrowdReports();
  const { isFavorite, toggleFavorite } = useFavorites(user?.id);

  const filteredPlaces = destinations.filter((place) => {
    const matchesCity =
      activeCity === 'All' || place.city === 'All' || place.city === activeCity;
    const matchesTab = place.category === activeTab;
    return matchesCity && matchesTab;
  });

  const getLatestCrowd = (placeId: string, placeName: string) => {
    const match = reports.find(
      (r) => r.destination_id === placeId || r.place_name === placeName
    );
    return match?.crowd_level ?? null;
  };

  return (
    <div className="space-y-8 px-4 py-6 md:px-8">
      <SectionHeader
        title="Explore"
        subtitle="Discover Coastal Karnataka — live destinations, crowd reports & traveler reviews"
        accent="from-orange-600 to-amber-500"
      />

      {/* City filters */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setActiveCity('All')}
          className={`rounded-xl border px-4 py-2 text-sm transition-all ${
            activeCity === 'All'
              ? 'border-orange-600 bg-orange-600 text-white shadow-sm'
              : 'border-orange-200 bg-white text-gray-700 hover:bg-orange-50'
          }`}
        >
          All Cities
        </button>

        {cities.map((city) => (
          <button
            key={city.id}
            onClick={() => setActiveCity(city.name)}
            className={`rounded-xl border px-4 py-2 text-sm transition-all ${
              activeCity === city.name
                ? 'border-orange-600 bg-orange-600 text-white shadow-sm'
                : 'border-orange-200 bg-white text-gray-700 hover:bg-orange-50'
            }`}
          >
            {city.name}
          </button>
        ))}
      </div>

      {/* Category tabs */}
      <div className="flex w-fit gap-1 rounded-xl border border-orange-200 bg-white p-1 shadow-sm">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
              activeTab === tab
                ? 'bg-orange-600 text-white shadow-sm'
                : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">
            {activeTab} Destinations
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            {activeTab === 'Culture'
              ? 'Discover cultural traditions, save favorites, and read traveler reviews'
              : 'Discover places worth visiting, save favorites, and check live crowd levels'}
          </p>
        </div>

        <span className="text-sm text-gray-600">{filteredPlaces.length} places</span>
      </div>

      {/* Destination cards */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-orange-200 border-t-orange-600" />
        </div>
      ) : filteredPlaces.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filteredPlaces.map((place) => {
            const isCultural = place.category === 'Culture';
            return (
              <DestinationCard
                key={place.id}
                name={place.name}
                description={place.description || ''}
                location={place.location}
                image={place.image_url || place.online_image_url || '/images/explore-fallback.jpg'}
                onlineImage={place.online_image_url || undefined}
                openingHours={place.opening_hours}
                entryFee={place.entry_fee}
                showCrowd={!isCultural}
                crowdLevel={isCultural ? null : getLatestCrowd(place.id, place.name)}
                isFavorite={isFavorite('destination', place.id)}
                onToggleFavorite={() =>
                  toggleFavorite({
                    target_type: 'destination',
                    target_id: place.id,
                    target_name: place.name,
                    city: place.city,
                    image_url: place.image_url || place.online_image_url,
                  }).catch(() => {})
                }
                onOpenEngagement={(tab) =>
                  setSelectedPlace({ place, tab: isCultural ? 'reviews' : tab })
                }
              />
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-orange-200 bg-white py-16 text-center shadow-sm">
          <h3 className="text-lg font-medium text-gray-900">No destinations found</h3>
          <p className="mt-2 text-sm text-gray-600">Try selecting another city or category.</p>
        </div>
      )}

      {selectedPlace && (
        <PlaceEngagementModal
          targetType="destination"
          targetId={selectedPlace.place.id}
          targetName={selectedPlace.place.name}
          city={selectedPlace.place.city}
          enableCrowd={selectedPlace.place.category !== 'Culture'}
          initialTab={
            selectedPlace.place.category === 'Culture' ? 'reviews' : selectedPlace.tab
          }
          onClose={() => setSelectedPlace(null)}
        />
      )}
    </div>
  );
}
