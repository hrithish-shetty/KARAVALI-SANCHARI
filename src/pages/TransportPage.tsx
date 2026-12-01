import { useState } from 'react';
import { GlassCard, SectionHeader, Badge } from '../components/UI';
import { useTransportRoutes, useTransportOptions } from '../hooks/useData';
import { openGoogleMapsDirections, openBookingSite } from '../lib/utils';

const CITIES = ['All', 'Mangalore', 'Udupi', 'Moodbidri', 'Karkala', 'Malpe Beach', 'St. Marys Island'];

export function TransportPage() {
  const [origin, setOrigin] = useState('All');
  const [destination, setDestination] = useState('All');

  const { routes, loading: routesLoading } = useTransportRoutes(
    origin === 'All' ? undefined : origin,
    destination === 'All' ? undefined : destination
  );
  const { options, loading: optionsLoading } = useTransportOptions();

  const getDuration = (minutes: number) => {
    if (minutes >= 60) {
      const hrs = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return `${hrs}h ${mins > 0 ? `${mins}m` : ''}`;
    }
    return `${minutes}m`;
  };

  // Group routes by origin-destination pair
  const groupedRoutes = routes.reduce((acc, route) => {
    const key = `${route.origin} → ${route.destination}`;
    if (!acc[key]) {
      acc[key] = {
        origin: route.origin,
        destination: route.destination,
        routes: [],
      };
    }
    acc[key].routes.push(route);
    return acc;
  }, {} as Record<string, { origin: string; destination: string; routes: typeof routes }>);

  return (
    <div className="space-y-10 px-4 md:px-8">
      <SectionHeader
        title="Transport Hub"
        subtitle="Get around Coastal Karnataka"
        accent="from-orange-600 to-amber-500"
      />

      {/* Route Filters */}
      <div className="space-y-4">
        <h3 className="text-gray-900 font-bold text-lg">Find Routes</h3>
        <div className="flex flex-wrap gap-2">
          <span className="text-gray-600 text-sm">From:</span>
          {CITIES.map((city) => (
            <button
              key={`origin-${city}`}
              onClick={() => setOrigin(city)}
              className={`px-3 py-1 rounded-lg text-xs transition border ${
                origin === city
                  ? 'bg-orange-600 border-orange-600 text-white shadow-sm'
                  : 'bg-white border-orange-200 text-gray-700 hover:bg-orange-50'
              }`}
            >
              {city}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="text-gray-600 text-sm">To:</span>
          {CITIES.map((city) => (
            <button
              key={`dest-${city}`}
              onClick={() => setDestination(city)}
              className={`px-3 py-1 rounded-lg text-xs transition border ${
                destination === city
                  ? 'bg-orange-500 border-orange-500 text-white shadow-sm'
                  : 'bg-white border-orange-200 text-gray-700 hover:bg-orange-50'
              }`}
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      {/* Route Cards */}
      <div>
        <h3 className="text-gray-900 font-bold text-xl mb-4">Available Routes</h3>
        {routesLoading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 animate-spin rounded-full border-2 border-orange-200 border-t-orange-600" />
          </div>
        ) : Object.keys(groupedRoutes).length === 0 ? (
          <GlassCard hover={false} className="p-8 text-center text-gray-500">
            No routes found. Try different filters.
          </GlassCard>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedRoutes).map(([key, group]) => (
              <div key={key}>
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="text-gray-900 font-semibold">{key}</div>
                  <button
                    onClick={() => openGoogleMapsDirections(group.origin, group.destination)}
                    className="text-xs text-orange-600 hover:text-orange-700 font-medium transition"
                  >
                    Open in Maps →
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {group.routes.map((route) => (
                    <GlassCard key={route.id} className="p-4">
                      <div className="flex items-start gap-3">
                        <span className="text-2xl">{route.icon}</span>
                        <div className="flex-1">
                          <div className="text-gray-900 font-semibold text-sm">{route.transport_type}</div>
                          <div className="text-gray-600 text-xs mt-1">{route.notes}</div>
                          <div className="flex items-center gap-3 mt-2">
                            <div className="text-orange-600 text-sm font-bold">
                              ₹{route.cost_min}–₹{route.cost_max}
                            </div>
                            <Badge color="amber">{getDuration(route.duration_minutes)}</Badge>
                          </div>
                          <div className="mt-2 text-xs text-gray-500">
                            <div>⏰ {route.operating_hours}</div>
                            <div>🚌 {route.frequency}</div>
                          </div>
                        </div>
                      </div>
                      {route.booking_url && (
                        <button
                          onClick={() => openBookingSite(route.booking_url)}
                          className="w-full mt-3 bg-orange-50 border border-orange-200 text-orange-700 font-medium text-xs py-2 rounded-lg hover:bg-orange-100 transition"
                        >
                          Book Now
                        </button>
                      )}
                    </GlassCard>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Transport Options */}
      <div>
        <h3 className="text-gray-900 font-bold text-xl mb-4">Transport Types Available</h3>
        {optionsLoading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 animate-spin rounded-full border-2 border-orange-200 border-t-orange-600" />
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {options.map((t) => (
              <GlassCard key={t.id} className={`p-4 text-center ${!t.is_available ? 'opacity-50' : ''}`}>
                <span className="text-2xl">{t.icon}</span>
                <div className="text-gray-900 font-semibold text-sm mt-2">{t.name}</div>
                <div className="text-gray-500 text-xs">{t.type}</div>
                <div className="text-orange-600 font-medium text-xs mt-1">{t.price_range}</div>
                {t.booking_url && (
                  <button
                    onClick={() => openBookingSite(t.booking_url)}
                    className="mt-2 text-xs text-orange-600 hover:text-orange-700 font-medium transition"
                  >
                    Book →
                  </button>
                )}
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}