import { useState, useEffect } from 'react';
import { GlassCard, Badge, SectionHeader } from '../components/UI';
import { useExperiences, useRestaurants } from '../hooks/useData';
import {
  openGoogleMaps,
  getGoogleMapsEmbedUrl,
  resolveExactPlaceQuery,
  getCurrentLocation,
} from '../lib/utils';

const CITY_LIST = ['Mangalore', 'Udupi', 'Moodbidri', 'Karkala'] as const;

export function MapPage() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedCity, setSelectedCity] = useState('Mangalore');
  const [focusedPlace, setFocusedPlace] = useState('Mangalore');
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const { experiences } = useExperiences();
  const { restaurants } = useRestaurants();

  const filters = ['All', 'Food', 'Attractions', 'Transport', 'Stay'];

  useEffect(() => {
    getCurrentLocation().then(setCurrentLocation);
  }, []);

  const focusPlaceOnMap = (placeName: string) => {
    setFocusedPlace(placeName);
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
        subtitle="Click any place to preview its exact location on Google Maps"
        accent="from-orange-600 to-amber-500"
      />

      {/* City Selector */}
      <div className="flex flex-wrap gap-2">
        {CITY_LIST.map((city) => (
          <button
            key={city}
            onClick={() => {
              setSelectedCity(city);
              focusPlaceOnMap(city);
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-all border ${
              selectedCity === city
                ? 'bg-orange-600 border-orange-600 text-white shadow-sm'
                : 'bg-white border-orange-200 text-gray-700 hover:bg-orange-50'
            }`}
          >
            {cityIcons[city] || '📍'} {city}
          </button>
        ))}
      </div>

      {/* Live Embedded Google Map */}
      <GlassCard hover={false} className="overflow-hidden p-0">
        <div className="px-4 py-3 border-b border-orange-200/80 flex items-center justify-between flex-wrap gap-2 bg-orange-50/70">
          <div className="text-sm">
            <span className="text-gray-500">Showing exact location: </span>
            <span className="text-gray-900 font-semibold">{resolveExactPlaceQuery(focusedPlace)}</span>
          </div>
          <button
            onClick={() => openGoogleMaps(focusedPlace)}
            className="text-xs bg-orange-600 hover:bg-orange-700 text-white font-semibold px-3 py-1.5 rounded-lg transition"
          >
            Open in Google Maps ↗
          </button>
        </div>
        <div className="w-full h-80 md:h-96 bg-orange-50">
          <iframe
            key={focusedPlace}
            title={`Google Map of ${focusedPlace}`}
            src={getGoogleMapsEmbedUrl(focusedPlace)}
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </GlassCard>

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
            {f === 'Food' ? '🍛' : f === 'Attractions' ? '🏛️' : f === 'Transport' ? '🚆' : f === 'Stay' ? '🏨' : ''} {f}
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
                  `https://www.google.com/maps/search/?api=1&query=${currentLocation.latitude},${currentLocation.longitude}`,
                  '_blank'
                );
              }
            }}
            disabled={!currentLocation}
            className="bg-orange-100 border border-orange-200 text-orange-700 font-medium px-4 py-2 rounded-lg text-sm hover:bg-orange-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Open My Location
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
              onClick={() => {
                focusPlaceOnMap(exp.title);
                openGoogleMaps(exp.title);
              }}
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
                Show Exact Location ↗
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
                const placeLabel = r.address ? `${r.name}, ${r.address}` : r.name;
                focusPlaceOnMap(placeLabel);
                openGoogleMaps(placeLabel);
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
                Show Exact Location ↗
              </div>
            </GlassCard>
          ))}

        {/* Stay Options */}
        {(activeFilter === 'All' || activeFilter === 'Stay') &&
          [
            { name: 'Vivanta Mangalore (Taj Gateway)', type: 'Premium', price: '₹6,000/night', icon: '🏨' },
            { name: 'Hotel Deepa Comforts', type: 'Mid-range', price: '₹2,500/night', icon: '🏨' },
            { name: 'Zostel Mangalore', type: 'Hostel', price: '₹800/night', icon: '🛏️' },
          ].map((stay) => (
            <GlassCard
              key={stay.name}
              className="p-5 group"
              onClick={() => {
                focusPlaceOnMap(stay.name);
                openGoogleMaps(stay.name);
              }}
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
                Show Exact Location ↗
              </div>
            </GlassCard>
          ))}
      </div>

      {/* Quick Map Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: '🌊', title: 'Panambur Beach', subtitle: 'Sunset & Surfing', query: 'Panambur Beach' },
          { icon: '🛕', title: 'Krishna Temple', subtitle: 'Udupi', query: 'Krishna Mutt Darshan' },
          { icon: '🏝️', title: "St. Mary's Island", subtitle: 'Malpe Ferry', query: 'Malpe to St. Marys Island Ferry' },
          { icon: '🗿', title: 'Gomateshwara', subtitle: 'Karkala', query: 'Gomateshwara Statue' },
        ].map((item) => (
          <button
            key={item.title}
            onClick={() => {
              focusPlaceOnMap(item.query);
              openGoogleMaps(item.query);
            }}
            className="p-4 rounded-xl bg-white border border-orange-200 hover:bg-orange-50 shadow-sm transition text-left"
          >
            <span className="text-2xl">{item.icon}</span>
            <div className="text-gray-900 font-semibold mt-2">{item.title}</div>
            <div className="text-gray-600 text-xs">{item.subtitle}</div>
          </button>
        ))}
      </div>

      {/* Open Full Map */}
      <GlassCard hover={false} className="p-6 text-center">
        <div className="text-gray-600 text-sm mb-3">Explore all Coastal Karnataka on Google Maps</div>
        <button
          onClick={() => openGoogleMaps('Coastal Karnataka, India')}
          className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-6 py-3 rounded-xl font-semibold text-sm hover:opacity-90 transition shadow-sm"
        >
          Open Full Map in Google Maps ↗
        </button>
      </GlassCard>
    </div>
  );
}
