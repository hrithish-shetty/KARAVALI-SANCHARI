
import { useState } from 'react';
import { SectionHeader } from '../components/UI';
import { DestinationCard } from '../components/DestinationCard';
import { useCities } from '../hooks/useData';
import { exploreData } from '../data/exploreData';

// CHANGE THIS VALUE TO TEST BOTH VERSIONS
const IMAGE_SOURCE: 'local' | 'online' = 'local';
const tabs = ['Nature', 'Culture', 'History'] as const;

export function ExplorePage() {
  const [activeCity, setActiveCity] = useState('All');
  const [activeTab, setActiveTab] =
    useState<(typeof tabs)[number]>('Nature');

  const { cities } = useCities();

  const filteredPlaces = exploreData.filter((place) => {
    const matchesCity =
      activeCity === 'All' ||
      place.city === 'All' ||
      place.city === activeCity;

    const matchesTab = place.category === activeTab;

    return matchesCity && matchesTab;
  });

  return (
    <div className="space-y-8 px-4 py-6 md:px-8">

      <SectionHeader
        title="Explore"
        subtitle="Discover Coastal Karnataka"
        accent="from-orange-600 to-amber-500"
      />

      {/* City filters */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setActiveCity('All')}
          className={`rounded-xl border px-4 py-2 text-sm
            transition-all ${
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
            className={`rounded-xl border px-4 py-2 text-sm
              transition-all ${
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
      <div className="flex w-fit gap-1 rounded-xl
        border border-orange-200 bg-white p-1 shadow-sm">

        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`rounded-lg px-4 py-2 text-sm
              font-medium transition-all ${
                activeTab === tab
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-orange-600 hover:bg-orange-50'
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
            Discover places worth visiting
          </p>
        </div>

        <span className="text-sm text-gray-600">
          {filteredPlaces.length} places
        </span>
      </div>

      {/* Destination cards */}
      {filteredPlaces.length > 0 ? (
        <div className="grid grid-cols-1 gap-6
          sm:grid-cols-2 xl:grid-cols-3">

          {filteredPlaces.map((place) => (
            <DestinationCard
              key={place.name}
              name={place.name}
              description={place.desc}
              location={place.location}
              image={
                IMAGE_SOURCE === 'local'
                  ? place.localImage
                  : place.onlineImage
              }
              onlineImage={place.onlineImage}
            />
          ))}

        </div>
      ) : (
        <div className="rounded-2xl border border-orange-200
          bg-white py-16 text-center shadow-sm">
          <h3 className="text-lg font-medium text-gray-900">
            No destinations found
          </h3>
          <p className="mt-2 text-sm text-gray-600">
            Try selecting another city.
          </p>
        </div>
      )}
    </div>
  );
}
