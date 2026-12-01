import { useState, useEffect } from 'react';
import { GlassCard, Badge, SectionHeader } from '../components/UI';
import { useExperiences, useRestaurants } from '../hooks/useData';
import { openGoogleMaps, getCurrentLocation } from '../lib/utils';

const CITY_COORDINATES = {
  'Mangalore': { lat: 12.9141, lng: 74.8560 },
  'Udupi': { lat: 13.3409, lng: 74.7560 },
  'Moodbidri': { lat: 13.0982, lng: 74.9936 },
  'Karkala': { lat: 13.2096, lng: 74.9836 },
};

export function MapPage() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedCity, setSelectedCity] = useState('Mangalore');
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const { experiences } = useExperiences();
  const { restaurants } = useRestaurants();

  const filters = ['All', 'Food', 'Attractions', 'Transport', 'Stay'];

  useEffect(() => {
    getCurrentLocation().then(setCurrentLocation);
  }, []);

  const openCityInMaps = (cityName: string) => {
    const coords = CITY_COORDINATES[cityName as keyof typeof CITY_COORDINATES];
    if (coords) {
      openGoogleMaps(cityName, coords.lat, coords.lng);
    } else {
      openGoogleMaps(cityName);
    }
  };

  const openPlaceInMaps = (place: { name: string; city?: string; lat?: number; lng?: number }) => {
    openGoogleMaps(place.name, place.lat, place.lng);
  };

  const cityIcons: Record<string, string> = {
    'Mangalore': '🌊',
    'Udupi': '🛕',
    'Moodbidri': '🏛️',
    'Karkala': '🗿',
  };

  return (
    <div className="space-y-6 px-4 md:px-8">
      <SectionHeader
        title="Interactive Map"
        subtitle="Explore Coastal Karnataka locations"
        accent="from-orange-600 to-amber-500"
      />

      {/* City Selector */}
      <div className="flex flex-wrap gap-2">
        {Object.keys(CITY_COORDINATES).map((city) => (
          <button
            key={city}
            onClick={() => {
              setSelectedCity(city);
              openCityInMaps(city);
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-all border ${
              selectedCity === city
                ? 'bg-orange-600 border-orange-600 text-white shadow-sm'
                : 'bg-white border-orange-200 text-gray-700 hover:bg-orange-50'
            }`}
          >
            {cityIcons[city] || '📍'} {city}
            <span className={`text-xs ${selectedCity === city ? 'text-orange-100' : 'text-orange-600'}`}>Open ↗</span>
          </button>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setActiveFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm border transition ${
              activeFilter === f
                ? 'bg-orange-600 border-orange-600 text-white shadow-sm'
                : 'bg-white border-orange-200 text-gray-700 hover:bg-orange-50'
            }`}
          >
            {f === 'Food' ? ' Curry' : f === 'Attractions' ? '🏛️' : f === 'Transport' ? '🚆' : f === 'Stay' ? '🏨' : ''} {f}
          </button>
        ))}
      </div>

      {/* Current Location Card */}
      <GlassCard hover={false} className="p-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📍</span>
            <div>
              <div className="text-gray-900 font-semibold">Your Location</div>
              <div className="text-gray-600 text-xs">
                {currentLocation
                  ? `${currentLocation.latitude.toFixed(6)}, ${currentLocation.longitude.toFixed(6)}`
                  : 'Location access denied or unavailable'}
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              if (currentLocation) {
                window.open(
                  `https://www.google.com/maps?q=${currentLocation.latitude},${currentLocation.longitude}`,
                  '_blank'
                );
              }
            }}
            disabled={!currentLocation}
            className="bg-orange-100 border border-orange-200 text-orange-700 font-medium px-4 py-2 rounded-lg text-sm hover:bg-orange-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Open in Maps
          </button>
        </div>
      </GlassCard>

      {/* Location Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Experiences as Attractions */}
        {(activeFilter === 'All' || activeFilter === 'Attractions') &&
          experiences.slice(0, 6).map((exp) => (
            <GlassCard
              key={exp.id}
              className="p-5 group"
              onClick={() => openPlaceInMaps({ name: exp.title, lat: exp.latitude || undefined, lng: exp.longitude || undefined })}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl">{exp.icon}</span>
                <div className="flex-1">
                  <div className="text-gray-900 font-semibold">{exp.title}</div>
                  <div className="text-gray-500 text-xs">{exp.category}</div>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge color="teal">{exp.category}</Badge>
                    {exp.price && <span className="text-orange-600 font-medium text-xs">{exp.price}</span>}
                  </div>
                </div>
              </div>
              <div className="mt-3 text-xs text-orange-600 font-medium opacity-0 group-hover:opacity-100 transition">
                Open in Google Maps ↗
              </div>
            </GlassCard>
          ))}

        {/* Restaurants as Food */}
        {(activeFilter === 'All' || activeFilter === 'Food') &&
          restaurants.slice(0, 4).map((r) => (
            <GlassCard
              key={r.id}
              className="p-5 group"
              onClick={() => {
                if (r.google_maps_url) {
                  window.open(r.google_maps_url, '_blank');
                } else {
                  openPlaceInMaps({ name: r.name });
                }
              }}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl">{r.icon}</span>
                <div className="flex-1">
                  <div className="text-gray-900 font-semibold">{r.name}</div>
                  <div className="text-gray-500 text-xs">{r.cuisine}</div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-orange-500 text-xs">{'★'.repeat(Math.floor(r.rating))}</span>
                    <Badge color={r.is_local_favorite ? 'emerald' : 'cyan'}>
                      {r.is_local_favorite ? 'Local' : 'Popular'}
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="mt-3 text-xs text-orange-600 font-medium opacity-0 group-hover:opacity-100 transition">
                View on Google Maps ↗
              </div>
            </GlassCard>
          ))}

        {/* Stay Options */}
        {(activeFilter === 'All' || activeFilter === 'Stay') &&
          [
            { name: 'Taj Gateway', type: 'Premium', price: '₹6,000/night', icon: '🏨' },
            { name: 'Hotel Deepa Comforts', type: 'Mid-range', price: '₹2,500/night', icon: '🏨' },
            { name: 'Zostel Mangalore', type: 'Hostel', price: '₹800/night', icon: '🛏️' },
          ].map((stay) => (
            <GlassCard
              key={stay.name}
              className="p-5 group"
              onClick={() => openPlaceInMaps({ name: stay.name + ' Mangalore' })}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl">{stay.icon}</span>
                <div className="flex-1">
                  <div className="text-gray-900 font-semibold">{stay.name}</div>
                  <div className="text-gray-500 text-xs">{stay.type}</div>
                  <div className="text-orange-600 font-medium text-sm mt-1">{stay.price}</div>
                </div>
              </div>
              <div className="mt-3 text-xs text-orange-600 font-medium opacity-0 group-hover:opacity-100 transition">
                View on Google Maps ↗
              </div>
            </GlassCard>
          ))}
      </div>

      {/* Quick Map Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button
          onClick={() => window.open('https://www.google.com/maps/search/panambur+beach+mangalore', '_blank')}
          className="p-4 rounded-xl bg-white border border-orange-200 hover:bg-orange-50 shadow-sm transition text-left"
        >
          <span className="text-2xl">🌊</span>
          <div className="text-gray-900 font-semibold mt-2">Panambur Beach</div>
          <div className="text-gray-600 text-xs">Sunset & Surfing</div>
        </button>
        <button
          onClick={() => window.open('https://www.google.com/maps/search/krishna+temple+udupi', '_blank')}
          className="p-4 rounded-xl bg-white border border-orange-200 hover:bg-orange-50 shadow-sm transition text-left"
        >
          <span className="text-2xl">🛕</span>
          <div className="text-gray-900 font-semibold mt-2">Krishna Temple</div>
          <div className="text-gray-600 text-xs">Udupi</div>
        </button>
        <button
          onClick={() => window.open('https://www.google.com/maps/search/st+marys+island+udupi', '_blank')}
          className="p-4 rounded-xl bg-white border border-orange-200 hover:bg-orange-50 shadow-sm transition text-left"
        >
          <span className="text-2xl">🏝️</span>
          <div className="text-gray-900 font-semibold mt-2">St. Mary's Island</div>
          <div className="text-gray-600 text-xs">Malpe Ferry</div>
        </button>
        <button
          onClick={() => window.open('https://www.google.com/maps/search/gomateshwara+karkala', '_blank')}
          className="p-4 rounded-xl bg-white border border-orange-200 hover:bg-orange-50 shadow-sm transition text-left"
        >
          <span className="text-2xl">🗿</span>
          <div className="text-gray-900 font-semibold mt-2">Gomateshwara</div>
          <div className="text-gray-600 text-xs">Karkala</div>
        </button>
      </div>

      {/* Open Full Map */}
      <GlassCard hover={false} className="p-6 text-center">
        <div className="text-gray-600 text-sm mb-3">Explore all Coastal Karnataka on Google Maps</div>
        <button
          onClick={() => window.open('https://www.google.com/maps/search/Coastal+Karnataka+India', '_blank')}
          className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-6 py-3 rounded-xl font-semibold text-sm hover:opacity-90 transition shadow-sm"
        >
          Open Full Map in Google Maps ↗
        </button>
      </GlassCard>
    </div>
  );
}
